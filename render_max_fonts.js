const sharp = require('sharp');

async function createMaxLegibilityShoot() {
  const canvasW = 1080;
  const canvasH = 1350; // Instagram Portrait 4:5

  const devicePath = 'D:/Downloads/weddinginvites/weddingwire_photos/01_ShaadiWalaCard_multidevice.png';
  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Product_Photography_Shoot.png';
  const outPathHD = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Product_Photography_Shoot_V3.png';

  // Resize device mockup to 1000px so we have maximum vertical breathing room for huge fonts
  const targetDeviceW = 1000;
  const deviceBuf = await sharp(devicePath)
    .resize({ width: targetDeviceW })
    .toBuffer();

  const devMeta = await sharp(deviceBuf).metadata();
  // Centered nicely with lots of room for giant text above and below
  const devTop = 440;
  const devLeft = Math.round((canvasW - devMeta.width) / 2);

  const shadowY = devTop + devMeta.height - 45;
  const shadowW = Math.round(targetDeviceW * 0.90);
  const shadowH = 80;

  const bgSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Rich Studio Dark Linen / Walnut Table Gradient with Spotlight -->
      <radialGradient id="spotlight" cx="50%" cy="48%" r="65%">
        <stop offset="0%" stop-color="#2e1f17" stop-opacity="1" />
        <stop offset="45%" stop-color="#1b120e" stop-opacity="1" />
        <stop offset="75%" stop-color="#100a08" stop-opacity="1" />
        <stop offset="100%" stop-color="#050302" stop-opacity="1" />
      </radialGradient>

      <!-- Soft ground contact shadow under devices -->
      <radialGradient id="contactShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.95" />
        <stop offset="60%" stop-color="#000000" stop-opacity="0.5" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>

      <!-- Brilliant Royal Gold Gradient for Accents & Text -->
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#D4AF37" />
        <stop offset="25%" stop-color="#FFF8D1" />
        <stop offset="50%" stop-color="#F3CA65" />
        <stop offset="75%" stop-color="#FFF8D1" />
        <stop offset="100%" stop-color="#B8860B" />
      </linearGradient>

      <!-- Soft Warm Studio Ambient Corner Glow -->
      <radialGradient id="warmAmberGlow" cx="85%" cy="15%" r="42%">
        <stop offset="0%" stop-color="#d4af37" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#d4af37" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="warmBottomGlow" cx="15%" cy="85%" r="42%">
        <stop offset="0%" stop-color="#c98a2c" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#c98a2c" stop-opacity="0" />
      </radialGradient>

      <filter id="badgeShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.6" />
      </filter>
    </defs>

    <!-- Studio Floor / Table -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#spotlight)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmAmberGlow)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmBottomGlow)" />

    <!-- Outer Luxury Border -->
    <rect x="22" y="22" width="${canvasW - 44}" height="${canvasH - 44}" rx="18" fill="none" stroke="url(#goldGrad)" stroke-width="1.8" stroke-opacity="0.55" />
    <rect x="32" y="32" width="${canvasW - 64}" height="${canvasH - 64}" rx="14" fill="none" stroke="url(#goldGrad)" stroke-width="0.8" stroke-opacity="0.25" />

    <!-- Corner Royal Floral Accents -->
    <circle cx="22" cy="22" r="6" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 22}" cy="22" r="6" fill="url(#goldGrad)" />
    <circle cx="22" cy="${canvasH - 22}" r="6" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 22}" cy="${canvasH - 22}" r="6" fill="url(#goldGrad)" />

    <!-- ==================== TOP HEADER (MAXIMUM BOLD & GIANT HEADLINES) ==================== -->
    <g transform="translate(0, 110)">
      <!-- Eyebrow Brand (Increased to 22px Bold) -->
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="22" letter-spacing="10" fill="#FFF2A3" font-weight="800">
        SHADIWALACARD.COM
      </text>
      <line x1="320" y1="18" x2="760" y2="18" stroke="url(#goldGrad)" stroke-width="1.8" opacity="0.9" />
      
      <!-- Main Headline 1 (Giant 54px Extra-Bold White) -->
      <text x="540" y="80" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="54" fill="#FFFFFF" font-weight="900" letter-spacing="2">
        ONE ROYAL INVITE
      </text>
      
      <!-- Main Headline 2 (Giant 50px Brilliant Gold) -->
      <text x="540" y="142" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="50" fill="url(#goldGrad)" font-weight="900" letter-spacing="1.5">
        PERFECT ON EVERY SCREEN
      </text>
      
      <!-- Sub-headline (Giant 26px Bold White with dark contrast shadow) -->
      <text x="540" y="196" text-anchor="middle" font-family="Arial, 'Segoe UI', sans-serif" font-size="26" fill="#FFFFFF" font-weight="700" letter-spacing="0.5">
        Phone • Tablet • Laptop • Never Blurry
      </text>
    </g>

    <!-- GROUND CONTACT SHADOW BEHIND HARDWARE -->
    <ellipse cx="540" cy="${shadowY}" rx="${Math.round(shadowW / 2)}" ry="${shadowH}" fill="url(#contactShadow)" />
    <ellipse cx="540" cy="${shadowY + 20}" rx="${Math.round(shadowW / 2.2)}" ry="${Math.round(shadowH * 0.75)}" fill="url(#contactShadow)" opacity="0.88" />

    <!-- ==================== BOTTOM HARDWARE BADGES (SUPER BOLD & 2X LARGER) ==================== -->
    <g transform="translate(0, ${canvasH - 250})">
      <!-- Badge 1: Laptop & Mac (Width 305, Height 86) -->
      <g transform="translate(45, 0)" filter="url(#badgeShadow)">
        <rect x="0" y="0" width="310" height="88" rx="20" fill="rgba(22, 14, 9, 0.95)" stroke="url(#goldGrad)" stroke-width="2" />
        <text x="155" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">💻 LAPTOP &amp; MAC</text>
        <text x="155" y="66" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#FFF2A3">Full-Screen Palace</text>
      </g>

      <!-- Badge 2: iPad & Tablet -->
      <g transform="translate(385, 0)" filter="url(#badgeShadow)">
        <rect x="0" y="0" width="310" height="88" rx="20" fill="rgba(22, 14, 9, 0.95)" stroke="url(#goldGrad)" stroke-width="2" />
        <text x="155" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">📲 IPAD &amp; TABLET</text>
        <text x="155" y="66" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#FFF2A3">Touch Photo Gallery</text>
      </g>

      <!-- Badge 3: Smartphone -->
      <g transform="translate(725, 0)" filter="url(#badgeShadow)">
        <rect x="0" y="0" width="310" height="88" rx="20" fill="rgba(22, 14, 9, 0.95)" stroke="url(#goldGrad)" stroke-width="2" />
        <text x="155" y="38" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">📱 SMARTPHONE</text>
        <text x="155" y="66" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#FFF2A3">1-Tap Google Maps</text>
      </g>

      <!-- Bottom Tagline & Price Banner (Giant 24px Bold Gold Pill) -->
      <g transform="translate(85, 118)" filter="url(#badgeShadow)">
        <rect x="0" y="0" width="910" height="64" rx="32" fill="rgba(10, 6, 4, 0.92)" stroke="url(#goldGrad)" stroke-width="1.8" />
        <text x="455" y="41" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#FFF5BA" font-weight="900" letter-spacing="1.5">
          👑 STARTING AT ₹799 • READY IN 3 MINS • LINK IN BIO
        </text>
      </g>
    </g>
  </svg>
  `;

  // Render SVG background canvas
  const bgBuf = await sharp(Buffer.from(bgSvg)).png().toBuffer();

  // Composite the device mockup on top of the studio background with exact placement
  const finalImage = await sharp(bgBuf)
    .composite([
      {
        input: deviceBuf,
        top: devTop,
        left: devLeft
      }
    ])
    .png({ quality: 95 })
    .toBuffer();

  await sharp(finalImage).toFile(outPathHD);
  try {
    await sharp(finalImage).toFile(outPath);
  } catch (e) {
    console.log('Main file was locked, HD version updated perfectly!');
  }

  console.log('Successfully generated MAX LEGIBILITY shoot at:', outPathHD);
}

createMaxLegibilityShoot().catch(console.error);
