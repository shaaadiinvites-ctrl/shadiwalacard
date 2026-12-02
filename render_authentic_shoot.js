const sharp = require('sharp');
const path = require('path');

async function createAuthenticProductShoot() {
  const canvasW = 1080;
  const canvasH = 1350;

  const devicePath = 'D:/Downloads/weddinginvites/weddingwire_photos/01_ShaadiWalaCard_multidevice.png';
  const rosePath = 'D:/Downloads/weddinginvites/abc/public/project3-assets/burgundy_rose.png';
  const lotusPath = 'D:/Downloads/weddinginvites/abc/public/project3-assets/champagne_lotus.png';
  const marigoldPath = 'D:/Downloads/weddinginvites/abc/public/project3-assets/marigold_petals.png';
  const envelopePath = 'D:/Downloads/weddinginvites/weddingwire_photos/05_ShaadiWalaCard_indian_envelope_new.jpg';
  const cardFoilPath = 'D:/Downloads/weddinginvites/weddingwire_photos/04_ShaadiWalaCard_indian_card_foil.jpg';

  const outPath = 'D:/Downloads/weddinginvites/instagram_responsive_shots/Instagram_Product_Photography_Shoot_V2.png';

  // 1. Wood Plank / Marble Luxury Surface SVG Background
  // We construct a physical table with plank lines, depth perspective, and a warm desk lamp lighting cone
  const tableSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Warm Directional Keylight (Top-Left 45 degree Studio Softbox) -->
      <radialGradient id="deskKeylight" cx="30%" cy="35%" r="75%">
        <stop offset="0%" stop-color="#4a3525" stop-opacity="1" />
        <stop offset="35%" stop-color="#2d1f15" stop-opacity="1" />
        <stop offset="70%" stop-color="#18110b" stop-opacity="1" />
        <stop offset="100%" stop-color="#0a0705" stop-opacity="1" />
      </radialGradient>

      <!-- Soft rim backlight from top right -->
      <radialGradient id="rimLight" cx="80%" cy="20%" r="50%">
        <stop offset="0%" stop-color="#c8963e" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#c8963e" stop-opacity="0" />
      </radialGradient>

      <!-- Plinth / Wooden Pedestal Stand Drop Shadow -->
      <radialGradient id="plinthShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.9" />
        <stop offset="60%" stop-color="#000000" stop-opacity="0.45" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>

      <!-- Royal Pedestal Surface Gradient (Polished Dark Oak Plinth) -->
      <linearGradient id="plinthSurface" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3c2a1c" />
        <stop offset="50%" stop-color="#281c13" />
        <stop offset="100%" stop-color="#17100a" />
      </linearGradient>
      <linearGradient id="plinthEdge" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#d4af37" stop-opacity="0.6" />
        <stop offset="50%" stop-color="#fdf6c7" stop-opacity="0.9" />
        <stop offset="100%" stop-color="#aa771c" stop-opacity="0.5" />
      </linearGradient>

      <!-- Prop Drop Shadow -->
      <filter id="propShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="12" />
        <feOffset dx="8" dy="16" result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.65" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <!-- Vignette -->
      <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
        <stop offset="60%" stop-color="#000000" stop-opacity="0" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0.7" />
      </radialGradient>
    </defs>

    <!-- Table Surface -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#deskKeylight)" />
    <rect width="${canvasW}" height="${canvasH}" fill="url(#rimLight)" />

    <!-- Subtle Wooden Table Grain Horizontal Grooves -->
    <line x1="0" y1="280" x2="${canvasW}" y2="280" stroke="#000000" stroke-width="2" opacity="0.4" />
    <line x1="0" y1="281" x2="${canvasW}" y2="281" stroke="#5a402d" stroke-width="1" opacity="0.15" />

    <line x1="0" y1="560" x2="${canvasW}" y2="560" stroke="#000000" stroke-width="2" opacity="0.4" />
    <line x1="0" y1="561" x2="${canvasW}" y2="561" stroke="#5a402d" stroke-width="1" opacity="0.15" />

    <line x1="0" y1="840" x2="${canvasW}" y2="840" stroke="#000000" stroke-width="2" opacity="0.4" />
    <line x1="0" y1="841" x2="${canvasW}" y2="841" stroke="#5a402d" stroke-width="1" opacity="0.15" />

    <line x1="0" y1="1120" x2="${canvasW}" y2="1120" stroke="#000000" stroke-width="2" opacity="0.4" />
    <line x1="0" y1="1121" x2="${canvasW}" y2="1121" stroke="#5a402d" stroke-width="1" opacity="0.15" />

    <!-- Solid Riser / Platform for the Devices -->
    <!-- Pedestal Base Shadow -->
    <ellipse cx="540" cy="855" rx="490" ry="85" fill="url(#plinthShadow)" />
    <ellipse cx="540" cy="865" rx="420" ry="55" fill="url(#plinthShadow)" opacity="0.9" />

    <!-- The Wooden Plinth / Tray on which the devices rest -->
    <g transform="translate(60, 480)">
      <!-- 3D Bevel Edge -->
      <polygon points="20,380 940,380 920,410 40,410" fill="#130c07" />
      <line x1="40" y1="410" x2="920" y2="410" stroke="url(#plinthEdge)" stroke-width="1.5" opacity="0.4" />

      <!-- Top Surface of the Tray / Podium -->
      <polygon points="60,30 900,30 940,380 20,380" fill="url(#plinthSurface)" />
      <!-- Gold Rim on the platform edge -->
      <polygon points="60,30 900,30 940,380 20,380" fill="none" stroke="url(#plinthEdge)" stroke-width="2" opacity="0.85" />
      
      <!-- Inner subtle inlay line -->
      <polygon points="75,42 885,42 922,368 38,368" fill="none" stroke="#d4af37" stroke-width="0.8" opacity="0.3" />
    </g>

    <!-- Overall Cinematic Lens Vignette -->
    <rect width="${canvasW}" height="${canvasH}" fill="url(#vignette)" pointer-events="none" />
  </svg>
  `;

  // 2. Prepare the real props
  // A. Real Physical Indian Wedding Envelope (props on the left table surface)
  const envelopeProp = await sharp(envelopePath)
    .resize({ width: 240, height: 160, fit: 'cover' })
    // Add border radius / subtle rotation via SVG or direct placement
    .toBuffer();

  // B. Real Gold Foil Card (props on the right table surface)
  const cardFoilProp = await sharp(cardFoilPath)
    .resize({ width: 200, height: 260, fit: 'cover' })
    .toBuffer();

  // C. Fresh Burgundy Rose (Prop in front left)
  const roseProp = await sharp(rosePath)
    .resize({ width: 220 })
    .toBuffer();

  // D. Fresh Marigold Petals (Prop in front right / scattered)
  const marigoldProp = await sharp(marigoldPath)
    .resize({ width: 260 })
    .toBuffer();

  // E. Devices Mockup placed on the plinth
  const deviceW = 920;
  const deviceBuf = await sharp(devicePath)
    .resize({ width: deviceW })
    .toBuffer();

  const devMeta = await sharp(deviceBuf).metadata();
  const devTop = 415; // Sits directly on top of the wooden riser platform
  const devLeft = Math.round((canvasW - devMeta.width) / 2);

  // 3. Header & Story Overlay SVG
  const textSvg = `
  <svg width="${canvasW}" height="${canvasH}" viewBox="0 0 ${canvasW} ${canvasH}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#C59B27" />
        <stop offset="30%" stop-color="#FDF6BA" />
        <stop offset="70%" stop-color="#D4AF37" />
        <stop offset="100%" stop-color="#AA771C" />
      </linearGradient>
      <filter id="textGlow">
        <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
        <feOffset dx="0" dy="2" />
        <feComponentTransfer><feFuncA type="linear" slope="0.8" /></feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <!-- Top Studio Title Plate -->
    <g transform="translate(0, 95)" filter="url(#textGlow)">
      <text x="540" y="0" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="13" letter-spacing="8" fill="#D4AF37" font-weight="600">SHADIWALACARD.COM • STUDIO SHOOT</text>
      <line x1="380" y1="12" x2="700" y2="12" stroke="url(#goldText)" stroke-width="0.8" opacity="0.6" />

      <text x="540" y="58" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="34" fill="#FFFFFF" font-weight="700" letter-spacing="1.5">ONE ROYAL INVITATION</text>
      <text x="540" y="100" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="32" fill="url(#goldText)" font-weight="700" letter-spacing="0.5">PERFECT ON EVERY SCREEN</text>
      <text x="540" y="136" text-anchor="middle" font-family="Arial, 'Segoe UI', sans-serif" font-size="15" fill="rgba(255,255,255,0.78)" letter-spacing="0.5">Laptop • iPad / Tablet • Mobile • Never Blurry • Never Cut Off</text>
    </g>

    <!-- Bottom Studio Caption Card -->
    <g transform="translate(0, ${canvasH - 150})">
      <rect x="180" y="0" width="720" height="74" rx="37" fill="rgba(18, 12, 8, 0.88)" stroke="url(#goldText)" stroke-width="1.2" />
      
      <text x="540" y="32" text-anchor="middle" font-family="'Cinzel', 'Playfair Display', Georgia, serif" font-size="16" fill="#FFFFFF" font-weight="700" letter-spacing="1">
        THE INTERACTIVE DIGITAL WEDDING CARD
      </text>
      <text x="540" y="54" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#D4AF37" font-weight="600" letter-spacing="1">
        ₹799 ONE-TIME • 1-TAP GOOGLE MAPS • SHARE ON WHATSAPP
      </text>
    </g>
  </svg>
  `;

  const baseBuf = await sharp(Buffer.from(tableSvg)).png().toBuffer();

  // Composite layers in real 3D order:
  // Table -> Props behind plinth -> Plinth & Devices -> Props in front of plinth -> Overlays
  await sharp(baseBuf)
    .composite([
      // Prop 1: Traditional envelope resting flat on the wooden table (left background)
      {
        input: envelopeProp,
        top: 420,
        left: 50
      },
      // Prop 2: Royal gold foil invitation card resting on right table surface
      {
        input: cardFoilProp,
        top: 380,
        left: 830
      },
      // The Devices placed cleanly on the podium/platform
      {
        input: deviceBuf,
        top: devTop,
        left: devLeft
      },
      // Prop 3: Fresh red rose resting in the front left foreground (adds depth & life)
      {
        input: roseProp,
        top: 860,
        left: 30
      },
      // Prop 4: Fresh golden marigold petals resting on the front right platform edge
      {
        input: marigoldProp,
        top: 850,
        left: 810
      },
      // Final Title & Story Overlay
      {
        input: Buffer.from(textSvg),
        top: 0,
        left: 0
      }
    ])
    .png({ quality: 95 })
    .toFile(outPath);

  console.log('Successfully generated authentic product shoot at:', outPath);
}

createAuthenticProductShoot().catch(console.error);
