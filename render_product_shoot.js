const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

async function createProductShoot() {
  const canvasW = 1080;
  const canvasH = 1350; // Ideal 4:5 Instagram Portrait size

  const devicePath = 'D:/Downloads/weddinginvites/weddingwire_photos/01_ShaadiWalaCard_multidevice.png';
  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Product_Photography_Shoot.png';

  // 1. Resize device mockup to fit gracefully across the 1080px width
  const targetDeviceW = 1020;
  const deviceBuf = await sharp(devicePath)
    .resize({ width: targetDeviceW })
    .toBuffer();

  const devMeta = await sharp(deviceBuf).metadata();
  const devTop = Math.round((canvasH - devMeta.height) / 2) + 20;
  const devLeft = Math.round((canvasW - devMeta.width) / 2);

  // 2. Build luxury studio background SVG with warm directional lighting, soft shadow under devices, gold borders, and badges
  const shadowY = devTop + devMeta.height - 40;
  const shadowW = Math.round(targetDeviceW * 0.88);
  const shadowH = 70;
  const shadowX = Math.round((canvasW - shadowW) / 2);

  const bgSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Rich Studio Dark Linen / Walnut Table Gradient with Spotlight -->
      <radialGradient id="spotlight" cx="50%" cy="48%" r="65%">
        <stop offset="0%" stop-color="#2a1e17" stop-opacity="1" />
        <stop offset="45%" stop-color="#18110d" stop-opacity="1" />
        <stop offset="75%" stop-color="#0e0a08" stop-opacity="1" />
        <stop offset="100%" stop-color="#050302" stop-opacity="1" />
      </radialGradient>

      <!-- Soft ground contact shadow under devices -->
      <radialGradient id="contactShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.85" />
        <stop offset="60%" stop-color="#000000" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>

      <!-- Royal Gold Gradient for Accents -->
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#BF953F" />
        <stop offset="25%" stop-color="#FCF6BA" />
        <stop offset="50%" stop-color="#B38728" />
        <stop offset="75%" stop-color="#FBF5B7" />
        <stop offset="100%" stop-color="#AA771C" />
      </linearGradient>

      <!-- Soft Warm Studio Ambient Corner Glow -->
      <radialGradient id="warmAmberGlow" cx="85%" cy="15%" r="40%">
        <stop offset="0%" stop-color="#d4af37" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#d4af37" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="warmBottomGlow" cx="15%" cy="85%" r="40%">
        <stop offset="0%" stop-color="#c98a2c" stop-opacity="0.12" />
        <stop offset="100%" stop-color="#c98a2c" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Studio Floor / Table -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#spotlight)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmAmberGlow)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#warmBottomGlow)" />

    <!-- Subtle Luxury Border -->
    <rect x="28" y="28" width="${canvasW - 56}" height="${canvasH - 56}" rx="16" fill="none" stroke="url(#goldGrad)" stroke-width="1.2" stroke-opacity="0.45" />
    <rect x="36" y="36" width="${canvasW - 72}" height="${canvasH - 72}" rx="12" fill="none" stroke="url(#goldGrad)" stroke-width="0.5" stroke-opacity="0.2" />

    <!-- Corner Royal Floral Accents (Subtle geometric diamonds) -->
    <circle cx="28" cy="28" r="4" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 28}" cy="28" r="4" fill="url(#goldGrad)" />
    <circle cx="28" cy="${canvasH - 28}" r="4" fill="url(#goldGrad)" />
    <circle cx="${canvasW - 28}" cy="${canvasH - 28}" r="4" fill="url(#goldGrad)" />

    <!-- TOP HEADER -->
    <g transform="translate(0, 110)">
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="14" letter-spacing="6" fill="#D4AF37" font-weight="600" opacity="0.95">SHADIWALACARD.COM</text>
      <line x1="420" y1="14" x2="660" y2="14" stroke="url(#goldGrad)" stroke-width="0.8" opacity="0.7" />
      
      <text x="540" y="60" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="36" fill="#FFFFFF" font-weight="700" letter-spacing="1">ONE ROYAL INVITE</text>
      <text x="540" y="105" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="34" fill="url(#goldGrad)" font-weight="700" letter-spacing="0.5">PERFECT ON EVERY SCREEN</text>
      <text x="540" y="145" text-anchor="middle" font-family="Arial, 'Segoe UI', sans-serif" font-size="16" fill="rgba(255,255,255,0.72)" letter-spacing="0.5">Fluid responsive experience • Never blurry • Never cut off</text>
    </g>

    <!-- GROUND CONTACT SHADOW BEHIND HARDWARE -->
    <ellipse cx="540" cy="${shadowY}" rx="${Math.round(shadowW / 2)}" ry="${shadowH}" fill="url(#contactShadow)" />
    <ellipse cx="540" cy="${shadowY + 15}" rx="${Math.round(shadowW / 2.3)}" ry="${Math.round(shadowH * 0.7)}" fill="url(#contactShadow)" opacity="0.8" />

    <!-- BOTTOM HARDWARE BADGES & HIGHLIGHTS -->
    <g transform="translate(0, ${canvasH - 190})">
      <!-- Badge Pill Backgrounds -->
      <g transform="translate(140, 0)">
        <rect x="0" y="0" width="230" height="58" rx="29" fill="rgba(255,255,255,0.04)" stroke="url(#goldGrad)" stroke-width="1" stroke-opacity="0.4" />
        <text x="115" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">💻 LAPTOP &amp; MAC</text>
        <text x="115" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="rgba(255,255,255,0.6)">Cinematic Palace View</text>
      </g>

      <g transform="translate(425, 0)">
        <rect x="0" y="0" width="230" height="58" rx="29" fill="rgba(255,255,255,0.04)" stroke="url(#goldGrad)" stroke-width="1" stroke-opacity="0.4" />
        <text x="115" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">📲 IPAD &amp; TABLET</text>
        <text x="115" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="rgba(255,255,255,0.6)">Touch-Friendly Gallery</text>
      </g>

      <g transform="translate(710, 0)">
        <rect x="0" y="0" width="230" height="58" rx="29" fill="rgba(255,255,255,0.04)" stroke="url(#goldGrad)" stroke-width="1" stroke-opacity="0.4" />
        <text x="115" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">📱 SMARTPHONE</text>
        <text x="115" y="44" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="rgba(255,255,255,0.6)">1-Tap Google Maps</text>
      </g>

      <!-- Bottom Tagline & Price -->
      <text x="540" y="115" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#D4AF37" font-weight="600" letter-spacing="1">
        👑 STARTING AT ₹799 ONE-TIME • READY IN 3 MINUTES
      </text>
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

  console.log('Successfully generated studio product shoot at:', outPath);
}

createProductShoot().catch(console.error);
