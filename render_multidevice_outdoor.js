const sharp = require('sharp');
const path = require('path');

async function createMultiDeviceOutdoorShoot() {
  const canvasW = 1080;
  const canvasH = 1350; // Instagram Portrait 4:5

  const multiDevicePath = 'D:/Downloads/weddinginvites/weddingwire_photos/01_ShaadiWalaCard_multidevice.png';
  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_MultiDevice_Outdoor_Shoot.png';

  // 1. Process 01_ShaadiWalaCard_multidevice.png
  // It contains the Laptop (back), iPad (mid), and Phone (front) with transparent background
  const multiDeviceBuf = await sharp(multiDevicePath)
    .resize({ width: 1040 }) // Width to sit prominently across the table
    .toBuffer();

  const devMeta = await sharp(multiDeviceBuf).metadata();
  console.log('MultiDevice size:', devMeta.width, 'x', devMeta.height);

  // Position: Sits right on the wooden table surface in the foreground/midground
  const devTop = 450;
  const devLeft = Math.round((canvasW - devMeta.width) / 2);

  // 2. Build the Outdoor Wedding Garden & Rustic Wooden Table Scene via SVG
  // - Background: Lush garden wedding venue with soft creamy optical bokeh (out-of-focus greens, floral pinks/marigolds, garden arches)
  // - Table: Realistic weathered wooden table planks with horizontal grain and natural sunlight
  // - Contact Shadows: Realistic physical contact shadows directly beneath each device base
  const sceneSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- OUTDOOR GARDEN BOKEH (Out of focus f/1.8 lens background) -->
      <linearGradient id="skyLight" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stop-color="#3a5a40" />
        <stop offset="40%" stop-color="#2d4a34" />
        <stop offset="100%" stop-color="#1b3022" />
      </linearGradient>

      <!-- Bokeh Blur Circles (Simulating sunlight filtering through garden trees & wedding florals) -->
      <radialGradient id="bokehSun" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff8db" stop-opacity="0.45" />
        <stop offset="60%" stop-color="#e9d8a6" stop-opacity="0.25" />
        <stop offset="100%" stop-color="#e9d8a6" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="bokehRose" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e29578" stop-opacity="0.35" />
        <stop offset="70%" stop-color="#b05244" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#b05244" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="bokehMarigold" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffb703" stop-opacity="0.38" />
        <stop offset="70%" stop-color="#fb8500" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#fb8500" stop-opacity="0" />
      </radialGradient>

      <!-- RUSTIC OUTDOOR WOODEN TABLE -->
      <linearGradient id="woodPlanks" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3d2c1e" />
        <stop offset="25%" stop-color="#2c1f15" />
        <stop offset="60%" stop-color="#1f150e" />
        <stop offset="100%" stop-color="#120c08" />
      </linearGradient>
      <linearGradient id="plankHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#5a422d" stop-opacity="0.2" />
        <stop offset="50%" stop-color="#7a5a3e" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#5a422d" stop-opacity="0.2" />
      </linearGradient>

      <!-- Realistic Ground Contact Shadow under Laptop, iPad & Phone -->
      <radialGradient id="laptopContactShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.95" />
        <stop offset="45%" stop-color="#000000" stop-opacity="0.6" />
        <stop offset="80%" stop-color="#000000" stop-opacity="0.15" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>

      <!-- Warm Sunlight Glancing from Top-Left (f/1.8 Flare) -->
      <radialGradient id="sunFlare" cx="15%" cy="10%" r="65%">
        <stop offset="0%" stop-color="#fff5cc" stop-opacity="0.35" />
        <stop offset="40%" stop-color="#ffdda1" stop-opacity="0.12" />
        <stop offset="100%" stop-color="#ffdda1" stop-opacity="0" />
      </radialGradient>

      <!-- Gold Accent Gradient -->
      <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C59B27" />
        <stop offset="35%" stop-color="#FFF2A3" />
        <stop offset="70%" stop-color="#D4AF37" />
        <stop offset="100%" stop-color="#9C6B16" />
      </linearGradient>
    </defs>

    <!-- 1. GARDEN BACKGROUND (Soft Bokeh Blur) -->
    <rect x="0" y="0" width="${canvasW}" height="640" fill="url(#skyLight)" />

    <!-- Bokeh Orbs (Simulating wedding venue garden lights & flowers) -->
    <circle cx="160" cy="180" r="140" fill="url(#bokehSun)" />
    <circle cx="340" cy="120" r="90" fill="url(#bokehSun)" />
    <circle cx="880" cy="190" r="160" fill="url(#bokehSun)" />
    <circle cx="720" cy="130" r="110" fill="url(#bokehRose)" />
    <circle cx="530" cy="210" r="130" fill="url(#bokehMarigold)" />
    <circle cx="90" cy="310" r="100" fill="url(#bokehRose)" />
    <circle cx="980" cy="340" r="120" fill="url(#bokehMarigold)" />
    <circle cx="440" cy="280" r="80" fill="url(#bokehSun)" />

    <!-- 2. RUSTIC WOODEN TABLE (Where all 3 devices sit) -->
    <!-- Table Horizon / Edge -->
    <polygon points="0,520 ${canvasW},520 ${canvasW},${canvasH} 0,${canvasH}" fill="url(#woodPlanks)" />
    <line x1="0" y1="520" x2="${canvasW}" y2="520" stroke="#1a120b" stroke-width="3" />
    <line x1="0" y1="522" x2="${canvasW}" y2="522" stroke="#684a32" stroke-width="1.5" opacity="0.6" />

    <!-- Wooden Table Planks (Horizontal Grooves with Depth & Sunlight) -->
    <g opacity="0.85">
      <!-- Plank 1 -->
      <line x1="0" y1="620" x2="${canvasW}" y2="620" stroke="#0b0704" stroke-width="3" />
      <line x1="0" y1="622" x2="${canvasW}" y2="622" stroke="#5a3e28" stroke-width="1.2" opacity="0.4" />
      <!-- Plank 2 -->
      <line x1="0" y1="740" x2="${canvasW}" y2="740" stroke="#0b0704" stroke-width="3.5" />
      <line x1="0" y1="742" x2="${canvasW}" y2="742" stroke="#5a3e28" stroke-width="1.2" opacity="0.4" />
      <!-- Plank 3 -->
      <line x1="0" y1="870" x2="${canvasW}" y2="870" stroke="#0b0704" stroke-width="4" />
      <line x1="0" y1="872" x2="${canvasW}" y2="872" stroke="#5a3e28" stroke-width="1.5" opacity="0.45" />
      <!-- Plank 4 -->
      <line x1="0" y1="1010" x2="${canvasW}" y2="1010" stroke="#0b0704" stroke-width="4" />
      <line x1="0" y1="1012" x2="${canvasW}" y2="1012" stroke="#5a3e28" stroke-width="1.5" opacity="0.5" />
      <!-- Plank 5 -->
      <line x1="0" y1="1160" x2="${canvasW}" y2="1160" stroke="#0b0704" stroke-width="4" />
      <line x1="0" y1="1162" x2="${canvasW}" y2="1162" stroke="#5a3e28" stroke-width="1.5" opacity="0.5" />
    </g>

    <!-- Warm Daylight Sun Glancing over the Table -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#sunFlare)" />

    <!-- 3. HEAVY PHYSICAL CONTACT SHADOWS DIRECTLY UNDER 01_ShaadiWalaCard_multidevice -->
    <!-- Laptop Base Contact Shadow (Back center) -->
    <ellipse cx="540" cy="880" rx="430" ry="42" fill="url(#laptopContactShadow)" />
    <ellipse cx="540" cy="888" rx="360" ry="24" fill="url(#laptopContactShadow)" opacity="0.85" />
    
    <!-- iPad Base Shadow (Left front) -->
    <ellipse cx="320" cy="915" rx="190" ry="32" fill="url(#laptopContactShadow)" opacity="0.9" />

    <!-- Smartphone Base Shadow (Right front) -->
    <ellipse cx="780" cy="930" rx="130" ry="26" fill="url(#laptopContactShadow)" opacity="0.9" />

    <!-- 4. TOP EDITORIAL WEDDING TITLE -->
    <g transform="translate(0, 85)">
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="13" letter-spacing="8" fill="#D4AF37" font-weight="600">
        SHADIWALACARD.COM • LIVE WEDDING DEMO
      </text>
      <line x1="390" y1="12" x2="690" y2="12" stroke="url(#goldText)" stroke-width="0.8" opacity="0.7" />

      <text x="540" y="55" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="36" fill="#FFFFFF" font-weight="700" letter-spacing="1.5">
        ONE ROYAL INVITATION
      </text>
      <text x="540" y="96" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="32" fill="url(#goldText)" font-weight="700" letter-spacing="0.5">
        PERFECT ON EVERY SCREEN
      </text>
      <text x="540" y="132" text-anchor="middle" font-family="Arial, 'Segoe UI', sans-serif" font-size="15" fill="rgba(255,255,255,0.85)" letter-spacing="0.5">
        Laptop • Tablet / iPad • Smartphone • Never Blurry • Never Cut Off
      </text>
    </g>

    <!-- 5. BOTTOM EDITORIAL CAPTION CARD (Resting on Table Foreground) -->
    <g transform="translate(0, 1140)">
      <!-- Frosted Wood Plaque -->
      <rect x="120" y="0" width="840" height="110" rx="20" fill="rgba(15, 10, 7, 0.88)" stroke="url(#goldText)" stroke-width="1.2" />
      
      <!-- 3 Device Feature Indicators -->
      <g transform="translate(150, 22)">
        <text x="70" y="22" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">💻 LAPTOP &amp; MAC</text>
        <text x="70" y="42" font-family="Arial, sans-serif" font-size="12" fill="rgba(255,255,255,0.65)">Full-Screen Palace</text>

        <line x1="230" y1="10" x2="230" y2="55" stroke="rgba(212,175,55,0.3)" stroke-width="1" />

        <text x="320" y="22" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">📲 IPAD &amp; TABLET</text>
        <text x="320" y="42" font-family="Arial, sans-serif" font-size="12" fill="rgba(255,255,255,0.65)">Touch Photo Gallery</text>

        <line x1="500" y1="10" x2="500" y2="55" stroke="rgba(212,175,55,0.3)" stroke-width="1" />

        <text x="600" y="22" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">📱 SMARTPHONE</text>
        <text x="600" y="42" font-family="Arial, sans-serif" font-size="12" fill="rgba(255,255,255,0.65)">1-Tap Google Maps</text>
      </g>

      <!-- Pricing / CTA -->
      <text x="540" y="94" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#D4AF37" font-weight="700" letter-spacing="1">
        👑 STARTING AT ₹799 ONE-TIME • READY IN 3 MINS • LINK IN BIO
      </text>
    </g>

    <!-- Subtle Gold Border Frame -->
    <rect x="22" y="22" width="${canvasW - 44}" height="${canvasH - 44}" rx="14" fill="none" stroke="url(#goldText)" stroke-width="1" stroke-opacity="0.35" />
  </svg>
  `;

  // Render the outdoor table + garden bokeh base
  const baseSceneBuf = await sharp(Buffer.from(sceneSvg)).png().toBuffer();

  // Composite 01_ShaadiWalaCard_multidevice.png onto the table surface with exact contact alignment
  await sharp(baseSceneBuf)
    .composite([
      {
        input: multiDeviceBuf,
        top: devTop,
        left: devLeft
      }
    ])
    .png({ quality: 95 })
    .toFile(outPath);

  console.log('Successfully created multi-device outdoor shoot at:', outPath);
}

createMultiDeviceOutdoorShoot().catch(console.error);
