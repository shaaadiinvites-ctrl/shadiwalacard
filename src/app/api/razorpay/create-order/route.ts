import { NextRequest, NextResponse } from "next/server";
import https from "https";
import { createServerSupabaseClient } from "@/lib/supabaseServer";
import { getTemplate, TEMPLATES } from "@/lib/templates";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { getClientGeo } from "@/lib/geo";
import { auth as firebaseAuth } from "@/lib/firebaseAdmin";

const SKIP_PAYMENT_PHONES = new Set(
  (process.env.VIP_SKIP_PAYMENT_PHONES || "8800115139")
    .split(",")
    .map((p) => p.replace(/\D/g, "").slice(-10))
    .filter(Boolean)
);

async function isVerifiedSkipPhone(
  customerPhone: string | undefined,
  firebaseIdToken: string | undefined
): Promise<boolean> {
  const requestedDigits = (customerPhone || "").replace(/\D/g, "").slice(-10);
  if (!requestedDigits || !SKIP_PAYMENT_PHONES.has(requestedDigits) || !firebaseIdToken) {
    return false;
  }
  try {
    const decoded = await firebaseAuth.verifyIdToken(firebaseIdToken);
    const tokenDigits = (decoded.phone_number || "").replace(/\D/g, "").slice(-10);
    return Boolean(tokenDigits && tokenDigits === requestedDigits);
  } catch (err) {
    console.warn("Skip-payment phone token verification failed:", err);
    return false;
  }
}

// Cloudflare Turnstile (free CAPTCHA) verification. If TURNSTILE_SECRET_KEY
// isn't set, this no-ops and lets requests through — so the site keeps
// working before you've set up a Turnstile account. Once you add the keys
// (see README / SECURITY-AUDIT.md), it starts actually blocking bots.
async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    });
    const data = await res.json();
    return data?.success === true;
  } catch (err) {
    console.error("Turnstile verification error:", err);
    return false;
  }
}

function postRazorpayOrderIPv4(
  payload: string,
  authHeader: string,
  timeoutMs: number = 6000
): Promise<{ ok: boolean; status: number; order: any }> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: "api.razorpay.com",
        port: 443,
        path: "/v1/orders",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
          Authorization: authHeader,
        },
        family: 4, // Enforce IPv4 socket so Windows dual-stack never hangs
        timeout: timeoutMs,
      },
      (res) => {
        let raw = "";
        res.on("data", (chunk) => {
          raw += chunk;
        });
        res.on("end", () => {
          try {
            resolve({
              ok: (res.statusCode || 500) >= 200 && (res.statusCode || 500) < 300,
              status: res.statusCode || 500,
              order: JSON.parse(raw),
            });
          } catch {
            resolve({
              ok: (res.statusCode || 500) >= 200 && (res.statusCode || 500) < 300,
              status: res.statusCode || 500,
              order: { error: { description: raw } },
            });
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy(new Error("Razorpay request timed out"));
    });
    req.on("error", reject);
    req.write(payload);
    req.end();
  });
}

// POST /api/razorpay/create-order
// Body: { templateId: string, turnstileToken?: string }
// Creates a Razorpay order for the template's price, records it in
// payment_orders (status='created'), and returns what the client needs to
// open the Razorpay Checkout modal.
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const geo = getClientGeo(req);
    const { ok } = await checkRateLimit("create-order", ip, 8, 600); // 8 per 10 min per IP
    if (!ok) {
      return NextResponse.json({ error: "Too many attempts. Please wait a few minutes and try again." }, { status: 429 });
    }

    const { templateId, turnstileToken, couponCode, phone: customerPhone, firebaseIdToken } = await req.json();

    if (!(await verifyTurnstile(turnstileToken, ip))) {
      return NextResponse.json({ error: "Verification failed. Please refresh the page and try again." }, { status: 400 });
    }

    if (templateId && !TEMPLATES.some((t) => t.id === templateId)) {
      return NextResponse.json({ error: "Invalid template selected." }, { status: 400 });
    }

    const template = getTemplate(templateId);

    const supabase = createServerSupabaseClient();
    let couponRow: any = null;
    let finalPrice = template.priceInr;
    const cleanCoupon = (couponCode || "").trim().toUpperCase();

    if (cleanCoupon) {
      try {
        const { data } = await supabase
          .from("coupons")
          .select("*")
          .eq("code", cleanCoupon)
          .eq("is_active", true)
          .single();
        if (data) couponRow = data;
      } catch (err) {
        console.warn("Could not query coupons table:", err);
      }
    }

    if (couponRow) {
      if (couponRow.discount_type === "percentage") {
        const discountAmt = Math.round((template.priceInr * couponRow.discount_value) / 100);
        finalPrice = Math.max(0, template.priceInr - discountAmt);
      } else if (couponRow.discount_type === "flat") {
        finalPrice = Math.max(9, template.priceInr - couponRow.discount_value);
      }
    } else {
      if (cleanCoupon === "SHADI10") {
        finalPrice = finalPrice - Math.round(finalPrice * 0.1);
      } else if (cleanCoupon === "SHADI790" || cleanCoupon === "RD790" || cleanCoupon === "RS790" || cleanCoupon === "TEST9") {
        finalPrice = Math.max(9, finalPrice - 790);
      } else if (cleanCoupon === "CLICK199") {
        finalPrice = Math.min(finalPrice, 199);
      }
    }

    const isVipBypass = await isVerifiedSkipPhone(customerPhone, firebaseIdToken);
    if (isVipBypass) {
      finalPrice = 0;
    }

    const discountAmountInr = template.priceInr - finalPrice;

    // Zero-cost flow (100% OFF coupon or verified owner skip phone): Create verified order directly
    if (finalPrice === 0) {
      const freeOrderId = `free_order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const freePaymentId = `free_pay_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      const freeOrderPayload: Record<string, any> = {
        razorpay_order_id: freeOrderId,
        razorpay_payment_id: freePaymentId,
        template_id: template.id,
        amount_inr: 0,
        status: "verified",
        verified_at: new Date().toISOString(),
        customer_phone: customerPhone || null,
        coupon_id: isVipBypass ? null : couponRow?.id || null,
        coupon_code: isVipBypass ? null : cleanCoupon || null,
        discount_amount_inr: discountAmountInr,
        payment_method: isVipBypass ? "owner_skip" : "coupon_100",
        payment_method_details: isVipBypass
          ? `Verified owner phone (${customerPhone})`
          : `Free 100% OFF coupon (${cleanCoupon})`,
        razorpay_metadata: { geo },
        client_ip: geo.ip || null,
        client_city: geo.city || null,
        client_region: geo.region || null,
        client_country: geo.country || null,
      };

      let { data: row, error } = await supabase
        .from("payment_orders")
        .insert(freeOrderPayload)
        .select("id, template_id")
        .single();

      if (error && error.code === "PGRST204") {
        delete freeOrderPayload.client_ip;
        delete freeOrderPayload.client_city;
        delete freeOrderPayload.client_region;
        delete freeOrderPayload.client_country;
        const retry = await supabase
          .from("payment_orders")
          .insert(freeOrderPayload)
          .select("id, template_id")
          .single();
        row = retry.data;
        error = retry.error;
      }

      if (error || !row) {
        console.error("Supabase 100% coupon payment_orders insert error:", error);
        return NextResponse.json({ error: "Could not create order." }, { status: 500 });
      }

      const { signSetupLink } = await import("@/lib/linkSecurity");
      const signature = signSetupLink({
        po: row.id,
        template: row.template_id,
        email: "",
        phone: "",
      });

      if (customerPhone) {
        try {
          const { sendWhatsAppOrderConfirmation } = await import("@/lib/whatsapp");
          const reqOrigin = req.headers.get("origin") || "";
          const origin =
            reqOrigin && !reqOrigin.includes("localhost") && !reqOrigin.includes("127.0.0.1")
              ? reqOrigin
              : "https://shadiwalacard.com";
          const setupUrl = `${origin}/form?po=${row.id}&template=${row.template_id}&sig=${signature}`;
          await sendWhatsAppOrderConfirmation({
            phone: customerPhone,
            templateName: template.name,
            customizeUrl: setupUrl,
          });
        } catch (e) {
          console.error("WhatsApp dispatch error for 100% coupon:", e);
        }
      }

      return NextResponse.json({
        isFree: true,
        paymentOrderId: row.id,
        signature,
        templateName: template.name,
      });
    }

    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Payments aren't configured yet. RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are missing." },
        { status: 500 }
      );
    }

    const amountPaise = finalPrice * 100;
    if (amountPaise < 100) {
      return NextResponse.json({ error: "Amount must be at least 100 paise (₹1)." }, { status: 400 });
    }

    const authHeader = "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const payload = JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `tmpl_${template.id}_${Date.now()}`,
      notes: { template_id: template.id },
    });

    let order: any = null;
    let isOk = false;

    // Fast attempt via global fetch (3.5s fail-fast timeout)
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const razorpayRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: authHeader,
        },
        body: payload,
        signal: controller.signal,
      });
      clearTimeout(timer);
      order = await razorpayRes.json();
      isOk = razorpayRes.ok;
    } catch (fetchErr: any) {
      console.warn("Native fetch to Razorpay failed or timed out, switching to IPv4 fallback:", fetchErr.message);
    }

    // Resilient fallback via IPv4 socket
    if (!order) {
      try {
        const ipv4Res = await postRazorpayOrderIPv4(payload, authHeader, 6000);
        order = ipv4Res.order;
        isOk = ipv4Res.ok;
      } catch (sockErr: any) {
        console.error("IPv4 socket to Razorpay failed:", sockErr.message);
        return NextResponse.json(
          { error: "Payment gateway connection timed out. Please click Proceed to Payment to try again." },
          { status: 504 }
        );
      }
    }

    if (!isOk) {
      console.error("Razorpay order creation failed:", order);
      return NextResponse.json({ error: order?.error?.description || "Could not create payment order." }, { status: 502 });
    }

    const paidOrderPayload: Record<string, any> = {
      razorpay_order_id: order.id,
      template_id: template.id,
      amount_inr: finalPrice,
      status: "created",
      customer_phone: customerPhone || null,
      coupon_id: couponRow?.id || null,
      coupon_code: cleanCoupon || null,
      discount_amount_inr: discountAmountInr,
      razorpay_metadata: { geo },
      client_ip: geo.ip || null,
      client_city: geo.city || null,
      client_region: geo.region || null,
      client_country: geo.country || null,
    };

    let { data: row, error } = await supabase
      .from("payment_orders")
      .insert(paidOrderPayload)
      .select("id")
      .single();

    if (error && error.code === "PGRST204") {
      delete paidOrderPayload.client_ip;
      delete paidOrderPayload.client_city;
      delete paidOrderPayload.client_region;
      delete paidOrderPayload.client_country;
      const retry = await supabase
        .from("payment_orders")
        .insert(paidOrderPayload)
        .select("id")
        .single();
      row = retry.data;
      error = retry.error;
    }

    if (error || !row) {
      console.error("Supabase payment_orders insert error:", error);
      return NextResponse.json({ error: "Could not save payment order." }, { status: 500 });
    }

    return NextResponse.json({
      orderId: order.id,
      amountPaise,
      keyId,
      paymentOrderId: row.id,
      templateName: template.name,
    });
  } catch (err: any) {
    console.error("create-order route error:", err);
    const isTimeout = err?.name === "AbortError" || err?.message?.includes("timed out") || err?.message?.includes("Timeout");
    return NextResponse.json(
      { error: isTimeout ? "Payment gateway connection timed out. Please try again." : "Payment gateway is temporarily busy. Please try again." },
      { status: 500 }
    );
  }
}
