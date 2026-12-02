const sharp = require('sharp');
const path = require('path');

async function createShallowDepthShoot() {
  const canvasW = 1080;
  const canvasH = 1350; // Instagram Portrait 4:5

  const laptopScenePath = 'D:/Downloads/weddinginvites/weddingwire_photos/02_ShaadiWalaCard_laptop_website_new.jpg';
  const phonePath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/03_Mobile_Phone_View.png';
  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Outdoor_Product_Shoot.png';

  // 1. Process the main real photograph:
  // The laptop photo has real wooden table planks, realistic screen reflections, and shallow bokeh background.
  // We crop and place it into our 1080x1350 portrait canvas with subtle warm ambient grading.
  const laptopBuf = await sharp(laptopScenePath)
    .resize({ width: 1080, height: 750, fit: 'cover', position: 'center' })
    .toBuffer();

  // 2. Prepare the Mobile Phone resting on the wooden table in front of the laptop:
  // We build a realistic smartphone frame (iPhone bezel with thin metallic rim and glass reflection)
  // displaying the mobile invite with 1-tap Google maps, casting a soft shadow on the wood planks.
  const phoneScreenBuf = await sharp(phonePath)
    .resize({ width: 220, height: 476, fit: 'cover' })
    .toBuffer();

  const phoneSvgFrame = `
  <svg width="240" height="496" viewBox="0 0 240 496" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Sleek Titanium / Dark Gold Phone Bezel -->
      <linearGradient id="phoneBorder" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#3a2f26" />
        <stop offset="50%" stop-color="#c89d42" />
        <stop offset="100%" stop-color="#1e1814" />
      </linearGradient>
      <!-- Glass Screen Reflection Angle -->
      <linearGradient id="glassReflection" x1="0%" y1="0%" x2="100%" y2="60%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22" />
        <stop offset="40%" stop-color="#ffffff" stop-opacity="0.03" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </linearGradient>
      <!-- Soft Phone Drop Shadow on Table -->
      <radialGradient id="phoneTableShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.8" />
        <stop offset="70%" stop-color="#000000" stop-opacity="0.3" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
    </defs>
    <!-- Outer Phone Body with Curved Corners -->
    <rect x="0" y="0" width="240" height="496" rx="36" fill="#14100d" stroke="url(#phoneBorder)" stroke-width="2.5" />
    <rect x="3" y="3" width="234" height="490" rx="33" fill="#080605" />
    <!-- Dynamic Island / Speaker notch -->
    <rect x="95" y="14" width="50" height="12" rx="6" fill="#000000" />
    <circle cx="104" cy="20" r="3" fill="#181818" />
  </svg>
  `;

  // 3. Composite Phone screen into Phone body
  const framedPhone = await sharp(Buffer.from(phoneSvgFrame))
    .composite([
      {
        input: phoneScreenBuf,
        top: 10,
        left: 10
      },
      // Subtle glass sheen across screen
      {
        input: Buffer.from(`
          <svg width="220" height="476" xmlns="http://www.w3.org/2000/svg">
            <polygon points="0,0 220,0 120,476 0,476" fill="white" opacity="0.04" />
          </svg>
        `),
        top: 10,
        left: 10
      }
    ])
    .png()
    .toBuffer();

  // 4. Background Canvas & Editorial Design:
  // Top: Real photo of the laptop sitting in the bokeh environment
  // Bottom / Foreground: The wooden table extended naturally with realistic lighting and device story
  const compositeSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Rich Warm Outdoor Sunlight & Table Tone -->
      <linearGradient id="warmTableTone" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#140e0a" stop-opacity="0" />
        <stop offset="25%" stop-color="#140e0a" stop-opacity="0.85" />
        <stop offset="100%" stop-color="#090604" stop-opacity="0.98" />
      </linearGradient>

      <!-- Royal Gold Text Gradient -->
      <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C59B27" />
        <stop offset="35%" stop-color="#FFF2A3" />
        <stop offset="70%" stop-color="#D4AF37" />
        <stop offset="100%" stop-color="#9C6B16" />
      </linearGradient>

      <!-- Soft Table Drop Shadow under Phone -->
      <radialGradient id="phoneShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.88" />
        <stop offset="50%" stop-color="#000000" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
      
      <!-- Top Vignette to blend smoothly -->
      <linearGradient id="topVignette" x1="0" y1="0" x2="0" y2="100%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.65" />
        <stop offset="20%" stop-color="#000000" stop-opacity="0" />
      </linearGradient>
    </defs>

    <!-- Deep Warm Background Base -->
    <rect width="${canvasW}" height="${canvasH}" fill="#0d0906" />

    <!-- Top Vignette -->
    <rect width="${canvasW}" height="220" fill="url(#topVignette)" />

    <!-- Warm Gradient Transition from Photo to Bottom Card -->
    <rect x="0" y="580" width="${canvasW}" height="770" fill="url(#warmTableTone)" />

    <!-- TOP EDITORIAL HEADER -->
    <g transform="translate(0, 75)">
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="13" letter-spacing="8" fill="#D4AF37" font-weight="600">
        SHADIWALACARD.COM • ON-LOCATION SHOOT
      </text>
      <line x1="390" y1="12" x2="690" y2="12" stroke="url(#goldText)" stroke-width="0.8" opacity="0.6" />

      <text x="540" y="55" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="36" fill="#FFFFFF" font-weight="700" letter-spacing="1.5">
        ONE ROYAL INVITATION
      </text>
      <text x="540" y="96" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="32" fill="url(#goldText)" font-weight="700" letter-spacing="0.5">
        FLUID ON EVERY SCREEN
      </text>
    </g>

    <!-- Phone Ground Shadow on Table -->
    <ellipse cx="230" cy="1160" rx="140" ry="24" fill="url(#phoneShadow)" />
    <ellipse cx="230" cy="1170" rx="100" ry="16" fill="url(#phoneShadow)" opacity="0.7" />

    <!-- BOTTOM STORYTELLING CONTENT -->
    <g transform="translate(420, 800)">
      <!-- Feature 1: Big Screen -->
      <g transform="translate(0, 0)">
        <circle cx="20" cy="20" r="18" fill="rgba(212,175,55,0.12)" stroke="url(#goldText)" stroke-width="1" />
        <text x="20" y="25" text-anchor="middle" font-size="16">💻</text>
        <text x="55" y="16" font-family="'Cinzel', Georgia, serif" font-size="16" font-weight="700" fill="#FFFFFF">Widescreen Cinematic Palace</text>
        <text x="55" y="36" font-family="Arial, sans-serif" font-size="13" fill="rgba(255,255,255,0.65)">Full-screen couple photos, live music &amp; royal aesthetic</text>
      </g>

      <!-- Feature 2: Tablet -->
      <g transform="translate(0, 80)">
        <circle cx="20" cy="20" r="18" fill="rgba(212,175,55,0.12)" stroke="url(#goldText)" stroke-width="1" />
        <text x="20" y="25" text-anchor="middle" font-size="16">📲</text>
        <text x="55" y="16" font-family="'Cinzel', Georgia, serif" font-size="16" font-weight="700" fill="#FFFFFF">Tablet &amp; iPad Touch Layout</text>
        <text x="55" y="36" font-family="Arial, sans-serif" font-size="13" fill="rgba(255,255,255,0.65)">Smooth wax seal unboxing &amp; event schedule cards</text>
      </g>

      <!-- Feature 3: Mobile -->
      <g transform="translate(0, 160)">
        <circle cx="20" cy="20" r="18" fill="rgba(212,175,55,0.12)" stroke="url(#goldText)" stroke-width="1" />
        <text x="20" y="25" text-anchor="middle" font-size="16">📱</text>
        <text x="55" y="16" font-family="'Cinzel', Georgia, serif" font-size="16" font-weight="700" fill="#FFFFFF">1-Tap Google Maps Navigation</text>
        <text x="55" y="36" font-family="Arial, sans-serif" font-size="13" fill="rgba(255,255,255,0.65)">Instant WhatsApp sharing with 0 app downloads</text>
      </g>

      <!-- Pricing & CTA Ribbon -->
      <g transform="translate(0, 245)">
        <rect x="0" y="0" width="580" height="64" rx="32" fill="rgba(255,255,255,0.05)" stroke="url(#goldText)" stroke-width="1.2" />
        <text x="290" y="28" text-anchor="middle" font-family="'Cinzel', Georgia, serif" font-size="15" fill="#FFFFFF" font-weight="700" letter-spacing="1">
          JUST ₹799 ONE-TIME • READY IN 3 MINS
        </text>
        <text x="290" y="48" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#D4AF37" font-weight="600" letter-spacing="0.5">
          Tap the link in bio to try the live interactive demo
        </text>
      </g>
    </g>

    <!-- Outer Fine Gold Frame -->
    <rect x="24" y="24" width="${canvasW - 48}" height="${canvasH - 48}" rx="16" fill="none" stroke="url(#goldText)" stroke-width="1" stroke-opacity="0.35" />
  </svg>
  `;

  // Composite real laptop photograph + real mobile phone resting on table + editorial graphic layers
  await sharp(Buffer.from(compositeSvg))
    .composite([
      // 1. The real outdoor laptop photograph (sitting on real wooden table with soft outdoor bokeh)
      {
        input: laptopBuf,
        top: 140,
        left: 0,
        blend: 'over'
      },
      // 2. Re-apply the gradient blend over the lower half of the photo so it fades seamlessly into the desk
      {
        input: Buffer.from(`
          <svg width="${canvasW}" height="320" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="fadeWood" x1="0" y1="0" x2="0" y2="100%">
                <stop offset="0%" stop-color="#140e0a" stop-opacity="0" />
                <stop offset="60%" stop-color="#140e0a" stop-opacity="0.8" />
                <stop offset="100%" stop-color="#0d0906" stop-opacity="1" />
              </linearGradient>
            </defs>
            <rect width="${canvasW}" height="320" fill="url(#fadeWood)" />
          </svg>
        `),
        top: 600,
        left: 0
      },
      // 3. The physical smartphone resting on the wooden table foreground
      {
        input: framedPhone,
        top: 720,
        left: 110
      }
    ])
    .png({ quality: 95 })
    .toFile(outPath);

  console.log('Successfully generated outdoor shallow depth shoot at:', outPath);
}

createShallowDepthShoot().catch(console.error);
