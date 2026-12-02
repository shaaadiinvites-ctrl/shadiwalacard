const sharp = require('sharp');
const path = require('path');

async function createProductShootHighLegibility() {
  const canvasW = 1080;
  const canvasH = 1350; // Instagram Portrait 4:5

  const devicePath = 'D:/Downloads/weddinginvites/weddingwire_photos/01_ShaadiWalaCard_multidevice.png';
  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Product_Photography_Shoot_HD.png';

  // 1. Resize device mockup to fit prominently
  const targetDeviceW = 1030;
  const deviceBuf = await sharp(devicePath)
    .resize({ width: targetDeviceW })
    .toBuffer();

  const devMeta = await sharp(deviceBuf).metadata();
  // Slightly adjust vertical position to give comfortable breathing room for larger fonts
  const devTop = 450;
  const devLeft = Math.round((canvasW - devMeta.width) / 2);

  // 2. Build luxury studio background SVG with larger, high-contrast, bold fonts
  const shadowY = devTop + devMeta.height - 45;
  const shadowW = Math.round(targetDeviceW * 0.90);
  const shadowH = 75;

  const bgSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Rich Studio Dark Linen / Walnut Table Gradient with Spotlight -->
      <radialGradient id="spotlight" cx="50%" cy="48%" r="65%">
        <stop offset="0%" stop-color="#2c1e16" stop-opacity="1" />
        <stop offset="45%" stop-color="#19110d" stop-opacity="1" />
        <stop offset="75%" stop-color="#0f0a07" stop-opacity="1" />
        <stop offset="100%" stop-color="#050302" stop-opacity="1" />
      </radialGradient>

      <!-- Soft ground contact shadow under devices -->
      <radialGradient id="contactShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.9" />
        <stop offset="60%" stop-color="#000000" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>

      <!-- Royal Gold Gradient for Accents & Text -->
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C59B27" />
        <stop offset="25%" stop-color="#FFF3B3" />
        <stop offset="50%" stop-color="#D4AF37" />
        <stop offset="75%" stop-color="#FFF3B3" />
        <stop offset="100%" stop-color="#AA771C" />
      </linearGradient>

      <!-- Soft Warm Studio Ambient Corner Glow -->
      <radialGradient id="warmAmberGlow" cx="85%" cy="15%" r="42%">
        <stop offset="0%" stop-color="#d4af37" stop-opacity="0.20" />
        <stop offset="100%" stop-color="#d4af37" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="warmBottomGlow" cx="15%" cy="85%" r="42%">
        <stop offset="0%" stop-color="#c98a2c" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#c98a2c" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Studio Floor / Table -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#spotlight)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmAmberGlow)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmBottomGlow)" />

    <!-- Outer Luxury Border -->
    <rect x="24" y="24" width="${canvasW - 48}" height="${canvasH - 48}" rx="18" fill="none" stroke="url(#goldGrad)" stroke-width="1.5" stroke-opacity="0.5" />
    <rect x="34" y="34" width="${canvasW - 68}" height="${canvasH - 68}" rx="14" fill="none" stroke="url(#goldGrad)" stroke-width="0.8" stroke-opacity="0.25" />

    <!-- Corner Royal Floral Accents -->
    <circle cx="24" cy="24" r="5" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 24}" cy="24" r="5" fill="url(#goldGrad)" />
    <circle cx="24" cy="${canvasH - 24}" r="5" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 24}" cy="${canvasH - 24}" r="5" fill="url(#goldGrad)" />

    <!-- ==================== TOP HEADER (SIGNIFICANTLY ENLARGED & SHARPER) ==================== -->
    <g transform="translate(0, 115)">
      <!-- Eyebrow Brand Header (Enlarged from 14px -> 18px bold) -->
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="18" letter-spacing="8" fill="#F3CA65" font-weight="700">
        SHADIWALACARD.COM
      </text>
      <line x1="360" y1="16" x2="720" y2="16" stroke="url(#goldGrad)" stroke-width="1.2" opacity="0.85" />
      
      <!-- Main Headline 1 (Enlarged from 36px -> 46px bold) -->
      <text x="540" y="72" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="46" fill="#FFFFFF" font-weight="800" letter-spacing="2">
        ONE ROYAL INVITE
      </text>
      
      <!-- Main Headline 2 (Enlarged from 34px -> 42px bold with high-glow gold) -->
      <text x="540" y="124" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="42" fill="url(#goldGrad)" font-weight="800" letter-spacing="1">
        PERFECT ON EVERY SCREEN
      </text>
      
      <!-- Sub-headline (Enlarged from 16px -> 21px bold white) -->
      <text x="540" y="172" text-anchor="middle" font-family="Arial, 'Segoe UI', sans-serif" font-size="21" fill="#FFFFFF" font-weight="600" opacity="0.95" letter-spacing="0.5">
        Fluid Responsive Layout • Never Blurry • Never Cut Off
      </text>
    </g>

    <!-- GROUND CONTACT SHADOW BEHIND HARDWARE -->
    <ellipse cx="540" cy="${shadowY}" rx="${Math.round(shadowW / 2)}" ry="${shadowH}" fill="url(#contactShadow)" />
    <ellipse cx="540" cy="${shadowY + 18}" rx="${Math.round(shadowW / 2.2)}" ry="${Math.round(shadowH * 0.75)}" fill="url(#contactShadow)" opacity="0.85" />

    <!-- ==================== BOTTOM HARDWARE BADGES & HIGHLIGHTS ==================== -->
    <g transform="translate(0, ${canvasH - 225})">
      <!-- Badge 1: Laptop & Mac -->
      <g transform="translate(60, 0)">
        <rect x="0" y="0" width="290" height="74" rx="18" fill="rgba(25, 18, 13, 0.92)" stroke="url(#goldGrad)" stroke-width="1.4" />
        <text x="145" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">💻 LAPTOP &amp; MAC</text>
        <text x="145" y="55" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#F3CA65">Cinematic Palace View</text>
      </g>

      <!-- Badge 2: iPad & Tablet -->
      <g transform="translate(395, 0)">
        <rect x="0" y="0" width="290" height="74" rx="18" fill="rgba(25, 18, 13, 0.92)" stroke="url(#goldGrad)" stroke-width="1.4" />
        <text x="145" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">📲 IPAD &amp; TABLET</text>
        <text x="145" y="55" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#F3CA65">Touch-Friendly Gallery</text>
      </g>

      <!-- Badge 3: Smartphone -->
      <g transform="translate(730, 0)">
        <rect x="0" y="0" width="290" height="74" rx="18" fill="rgba(25, 18, 13, 0.92)" stroke="url(#goldGrad)" stroke-width="1.4" />
        <text x="145" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">📱 SMARTPHONE</text>
        <text x="145" y="55" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#F3CA65">1-Tap Google Maps</text>
      </g>

      <!-- Bottom Tagline & Price Banner (Enlarged from 15px -> 20px Bold Gold) -->
      <g transform="translate(140, 102)">
        <rect x="0" y="0" width="800" height="52" rx="26" fill="rgba(0,0,0,0.6)" stroke="url(#goldGrad)" stroke-width="1.2" />
        <text x="400" y="33" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="#FFF2A3" font-weight="800" letter-spacing="1.2">
          👑 STARTING AT ₹799 • READY IN 3 MINS • LINK IN BIO
        </text>
      </g>
    </g>
  </svg>
  `;

  // Render SVG background canvas
  const bgBuf = await sharp(Buffer.from(bgSvg)).png().toBuffer();

  // Composite the device mockup on top of the studio background with exact placement
  await sharp(bgBuf)
    .composite([
      {
        input: deviceBuf,
        top: devTop,
        left: devLeft
      }
    ])
    .png({ quality: 95 })
    .toFile(outPath);

  console.log('Successfully updated Instagram_Product_Photography_Shoot_HD.png with high-legibility bold fonts!');
}

createProductShootHighLegibility().catch(console.error);
