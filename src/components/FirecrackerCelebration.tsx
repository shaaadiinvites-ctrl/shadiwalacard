"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";

// Fixed-size pools to achieve 0-garbage-collection at 60fps
const MAX_ROCKETS = 30;
const MAX_SPARKS = 3000;
const MAX_FLASHES = 10;
const MAX_FLOWERS = 450;

const BLESSING_SALVO_DELAYS = [0, 180, 360, 550, 750]; // 5 staggered blessing rockets
const PALACE_SALVO_DELAYS = [0, 350, 750, 1200, 1700, 2250, 2800, 3200]; // 8 royal intro rockets
const LEGACY_PROTOTYPE_SLUG = "vishal-yadav-weds-pooja-2026";
const LEGACY_PROTOTYPE_COUNT = 1284;
const DEMO_SLUGS = new Set(["demo", "demo-crimson-sunset-beach", "demo-sunset-beach"]);

const BOTANICAL_ASSETS = [
  "/project3-assets/burgundy_rose.png",
  "/project3-assets/champagne_lotus.png",
  "/project3-assets/marigold_petals.png",
];

const BEACH_BOTANICAL_ASSETS = [
  "/sunset-beach-assets/hibiscus_coral.webp",
  "/sunset-beach-assets/frangipani_gold.webp",
  "/sunset-beach-assets/palm_frond.webp",
];

interface Palette {
  name: string;
  coreColors: string[];
  willowSprite: string;
  willowHex: string;
  strobeSprite: string;
}

const PALETTES: Palette[] = [
  // 1. 24K Crown Gold & Diamond White
  {
    name: "crown-gold",
    coreColors: ["gold", "amber", "white"],
    willowSprite: "gold",
    willowHex: "#fde68a",
    strobeSprite: "white",
  },
  // 2. Ruby Rose & Champagne
  {
    name: "ruby-rose",
    coreColors: ["ruby", "rose", "gold"],
    willowSprite: "rose",
    willowHex: "#fda4af",
    strobeSprite: "gold",
  },
  // 3. Royal Emerald & Gold
  {
    name: "royal-emerald",
    coreColors: ["emerald", "mint", "gold"],
    willowSprite: "emerald",
    willowHex: "#a7f3d0",
    strobeSprite: "white",
  },
  // 4. Starlight Sapphire & Silver-Gold
  {
    name: "starlight-sapphire",
    coreColors: ["sapphire", "sky", "gold"],
    willowSprite: "sapphire",
    willowHex: "#93c5fd",
    strobeSprite: "white",
  },
];

const BEACH_PALETTES: Palette[] = [
  // 1. Sunset Amber Gold & Pearl
  {
    name: "sunset-gold",
    coreColors: ["gold", "amber", "peach"],
    willowSprite: "gold",
    willowHex: "#FFE2B8",
    strobeSprite: "white",
  },
  // 2. Coral Hibiscus & Rose-Gold
  {
    name: "coral-hibiscus",
    coreColors: ["coral", "rose", "gold"],
    willowSprite: "coral",
    willowHex: "#fda4af",
    strobeSprite: "gold",
  },
  // 3. Crimson Dusk & Champagne
  {
    name: "crimson-dusk",
    coreColors: ["ruby", "coral", "peach"],
    willowSprite: "rose",
    willowHex: "#fecdd3",
    strobeSprite: "gold",
  },
  // 4. Ocean Mist Aqua & Pearl
  {
    name: "ocean-mist",
    coreColors: ["aqua", "sky", "gold"],
    willowSprite: "aqua",
    willowHex: "#a5f3fc",
    strobeSprite: "white",
  },
];

interface RocketParticle {
  active: boolean;
  x: number;
  y: number;
  targetY: number;
  vx: number;
  vy: number;
  gravity: number;
  age: number;
  phase: number;
  paletteIndex: number;
  mode: "sparks" | "flowers";
}

const BEACH_GULAL_COLORS = [
  "gulalMagenta",
  "gulalCoral",
  "gulalSaffron",
  "gulalAqua",
  "gulalViolet",
];

interface ColdPyroFountain {
  active: boolean;
  xRatio: number;
  yRatio: number;
  framesLeft: number;
  emitAccum: number;
  colorKey: string;
  accentKey: string;
}

interface SparkParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  alpha: number;
  decay: number;
  size: number;
  spriteKey: string;
  type: "willow" | "core" | "strobe" | "propellant" | "pollen" | "colorPlume";
  trailX: Float32Array; // length 5 circular buffer
  trailY: Float32Array;
  trailIndex: number;
  trailCount: number;
  age: number;
  id: number;
  colorHex: string;
}

interface FloralParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  terminalVy: number;
  uniqueFreq: number;
  uniquePhase: number;
  size: number;
  scale: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
  age: number;
  maxAge: number;
  progress: number;
  hasPoppedSparkles: boolean;
  spriteIndex: number; // 0: rose, 1: lotus, 2: marigold
}

interface SkyFlashParticle {
  active: boolean;
  x: number;
  y: number;
  alpha: number;
  decay: number;
}

// Generate pre-rendered radial glow sprites (32x32) for zero shadowBlur GPU cost
function createGlowSprite(core: string, mid: string, outer: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const rad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  rad.addColorStop(0, core);
  rad.addColorStop(0.35, mid);
  rad.addColorStop(0.7, outer);
  rad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 32, 32);
  return c;
}

// Generate asymmetric multi-lobe soft colour powder cloud sprite (64x64) to avoid circular bead look
function createColorCloudSprite(rgb: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const lobes = [
    { x: 32, y: 32, r: 26, a: 0.42 },
    { x: 25, y: 27, r: 21, a: 0.34 },
    { x: 39, y: 28, r: 20, a: 0.32 },
    { x: 28, y: 38, r: 21, a: 0.30 },
    { x: 37, y: 37, r: 19, a: 0.28 },
  ];

  for (let i = 0; i < lobes.length; i++) {
    const l = lobes[i];
    const rad = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
    rad.addColorStop(0, `rgba(${rgb}, ${l.a})`);
    rad.addColorStop(0.45, `rgba(${rgb}, ${l.a * 0.55})`);
    rad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 64, 64);
  }
  return c;
}

// Generate large atmospheric sky flash sprite (440x440)
function createFlashSprite(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 440;
  c.height = 440;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const rad = ctx.createRadialGradient(220, 220, 0, 220, 220, 220);
  rad.addColorStop(0, "rgba(255, 255, 245, 0.95)");
  rad.addColorStop(0.25, "rgba(253, 230, 138, 0.45)");
  rad.addColorStop(0.65, "rgba(245, 158, 11, 0.12)");
  rad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 440, 440);
  return c;
}

export interface FirecrackerCelebrationProps {
  weddingSlug?: string;
  initialCount?: number;
  language?: string;
  themeVariant?: "grand-palace" | "sunset-beach" | "crimson-sunset-beach";
}

export default function FirecrackerCelebration({
  weddingSlug,
  initialCount,
  language,
  themeVariant = "grand-palace",
}: FirecrackerCelebrationProps = {}) {
  const isBeachTheme = themeVariant !== "grand-palace";
  const shouldSyncBlessings = Boolean(weddingSlug && !DEMO_SLUGS.has(weddingSlug));
  const activePalettes = isBeachTheme ? BEACH_PALETTES : PALETTES;
  const activeBotanicalAssets = isBeachTheme ? BEACH_BOTANICAL_ASSETS : BOTANICAL_ASSETS;
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Every newly created template starts at 0. The legacy prototype invite ("vishal-yadav-weds-pooja-2026") retains 1284.
  const baseOffset = weddingSlug === LEGACY_PROTOTYPE_SLUG ? LEGACY_PROTOTYPE_COUNT : 0;
  const initialBaseCount = baseOffset + (typeof initialCount === "number" ? initialCount : 0);

  const storageKey = weddingSlug
    ? `shadi_blessings_${weddingSlug}`
    : "shadi_blessings_default";

  // Blessing counter state & persistence
  const [blessings, setBlessings] = useState(initialBaseCount);
  const [isCounterPopped, setIsCounterPopped] = useState(false);

  // Floating blessing badges (+1 🌸, etc.) & tap shockwave state
  const [floatingBlessings, setFloatingBlessings] = useState<
    Array<{ id: number; x: number; text: string }>
  >([]);
  const [shockwaveKey, setShockwaveKey] = useState(0);

  // Animation and pool references (stable across renders)
  const isSleepingRef = useRef(true);
  const animFrameIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const spritesRef = useRef<Record<string, HTMLCanvasElement>>({});
  const flashSpriteRef = useRef<HTMLCanvasElement | null>(null);
  const flowerSpritesRef = useRef<HTMLCanvasElement[]>([]);

  // Pre-allocated object pools
  const rocketsRef = useRef<RocketParticle[]>([]);
  const pyroFountainsRef = useRef<ColdPyroFountain[]>([]);
  const sparksRef = useRef<SparkParticle[]>([]);
  const flowersRef = useRef<FloralParticle[]>([]);
  const flashesRef = useRef<SkyFlashParticle[]>([]);

  // Timeouts for staggered salvos
  const salvoTimeoutsRef = useRef<NodeJS.Timeout[]>([]);

  // 1. Load persisted blessings on client mount & fetch latest global count from server
  useEffect(() => {
    let localCount = initialBaseCount;

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored !== null) {
        const val = parseInt(stored, 10);
        if (!isNaN(val) && val >= initialBaseCount) {
          localCount = val;
          setBlessings(val);
        }
      } else if (weddingSlug === LEGACY_PROTOTYPE_SLUG) {
        // Check legacy global key for prototype invite
        const legacy = localStorage.getItem("shadi_blessings_count");
        if (legacy !== null) {
          const val = parseInt(legacy, 10);
          if (!isNaN(val) && val >= LEGACY_PROTOTYPE_COUNT) {
            localCount = val;
            setBlessings(val);
          }
        }
      }
    } catch {
      // LocalStorage fallback
    }

    // Fetch latest shared count from database so all guests see synchronized count
    if (shouldSyncBlessings && weddingSlug) {
      fetch(`/api/wedding-analytics/track?slug=${encodeURIComponent(weddingSlug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.blessings === "number") {
            const serverTotal = baseOffset + data.blessings;
            setBlessings((prev) => {
              const fresh = Math.max(prev, serverTotal);
              try {
                localStorage.setItem(storageKey, fresh.toString());
              } catch {}
              return fresh;
            });
          }
        })
        .catch(() => {});
    }
  }, [storageKey, initialBaseCount, weddingSlug, baseOffset, shouldSyncBlessings]);

  // 2. Periodic background sync (every 12s when tab is active) to catch blessings from other guests
  useEffect(() => {
    if (!shouldSyncBlessings || !weddingSlug) return;

    const intervalId = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;

      fetch(`/api/wedding-analytics/track?slug=${encodeURIComponent(weddingSlug)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.blessings === "number") {
            const serverTotal = baseOffset + data.blessings;
            setBlessings((prev) => {
              if (serverTotal > prev) {
                try {
                  localStorage.setItem(storageKey, serverTotal.toString());
                } catch {}
                return serverTotal;
              }
              return prev;
            });
          }
        })
        .catch(() => {});
    }, 12000);

    return () => clearInterval(intervalId);
  }, [weddingSlug, baseOffset, storageKey, shouldSyncBlessings]);

  // Initialize pools, sprite atlas, and botanical offscreen canvases once on mount
  useEffect(() => {
    setMounted(true);

    // 1. Build Pre-Rendered Sprite Atlas (Zero ctx.shadowBlur in main loop)
    spritesRef.current = {
      white: createGlowSprite("#ffffff", "rgba(255, 255, 255, 0.9)", "rgba(255, 255, 255, 0.2)"),
      gold: createGlowSprite("#ffffff", "#fde68a", "#d4af37"),
      amber: createGlowSprite("#fffbeb", "#f59e0b", "#b45309"),
      ruby: createGlowSprite("#fff1f2", "#ff2a55", "#9f1239"),
      rose: createGlowSprite("#fff1f2", "#fda4af", "#e11d48"),
      emerald: createGlowSprite("#ecfdf5", "#34d399", "#047857"),
      mint: createGlowSprite("#f0fdf4", "#a7f3d0", "#10b981"),
      sapphire: createGlowSprite("#eff6ff", "#60a5fa", "#1d4ed8"),
      sky: createGlowSprite("#f0f9ff", "#e0f2fe", "#0284c7"),
      coral: createGlowSprite("#fff5f2", "#fb7185", "#e07a5f"),
      peach: createGlowSprite("#fff7ed", "#fdba74", "#ea580c"),
      aqua: createGlowSprite("#ecfeff", "#67e8f9", "#0891b2"),
      gulalMagenta: createColorCloudSprite("225, 29, 102"),
      gulalCoral: createColorCloudSprite("249, 102, 72"),
      gulalSaffron: createColorCloudSprite("245, 166, 35"),
      gulalAqua: createColorCloudSprite("20, 184, 180"),
      gulalViolet: createColorCloudSprite("168, 85, 247"),
      gulalPeach: createColorCloudSprite("253, 148, 120"),
    };
    flashSpriteRef.current = createFlashSprite();

    // 2. Pre-cache 48x48px offscreen canvases for the 3 botanical assets (Zero decoding lag)
    flowerSpritesRef.current = activeBotanicalAssets.map((src) => {
      const offCanvas = document.createElement("canvas");
      offCanvas.width = 48;
      offCanvas.height = 48;
      const ctx = offCanvas.getContext("2d");
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      img.onload = () => {
        if (ctx) {
          ctx.clearRect(0, 0, 48, 48);
          ctx.drawImage(img, 0, 0, 48, 48);
        }
      };
      return offCanvas;
    });

    // 3. Pre-allocate Rockets Pool
    rocketsRef.current = Array.from({ length: MAX_ROCKETS }, () => ({
      active: false,
      x: 0,
      y: 0,
      targetY: 0,
      vx: 0,
      vy: 0,
      gravity: 0.15,
      age: 0,
      phase: 0,
      paletteIndex: 0,
      mode: "flowers",
    }));

    // 4. Pre-allocate Sparks Pool with flat Float32Array circular trail buffers
    sparksRef.current = Array.from({ length: MAX_SPARKS }, (_, i) => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      drag: 0.958,
      gravity: 0.085,
      alpha: 1,
      decay: 0.012,
      size: 14,
      spriteKey: "gold",
      type: "willow",
      trailX: new Float32Array(5),
      trailY: new Float32Array(5),
      trailIndex: 0,
      trailCount: 0,
      age: 0,
      id: i,
      colorHex: "#fde68a",
    }));

    // 4B. Pre-allocate Colour Plume Stage Fountains for sunlit beach entrances
    pyroFountainsRef.current = Array.from({ length: 6 }, () => ({
      active: false,
      xRatio: 0.2,
      yRatio: 0.96,
      framesLeft: 0,
      emitAccum: 0,
      colorKey: "gulalMagenta",
      accentKey: "gulalPeach",
    }));

    // 5. Pre-allocate Floral Pool for Pushpavarsha with 3-Stage Rainfall Physics (Zero GC)
    flowersRef.current = Array.from({ length: MAX_FLOWERS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      terminalVy: 2.0,
      uniqueFreq: 0.03,
      uniquePhase: 0,
      size: 24,
      scale: 1.0,
      alpha: 1.0,
      rotation: 0,
      rotSpeed: 0.005,
      age: 0,
      maxAge: 250,
      progress: 0,
      hasPoppedSparkles: false,
      spriteIndex: 0,
    }));

    // 6. Pre-allocate Sky Flashes Pool
    flashesRef.current = Array.from({ length: MAX_FLASHES }, () => ({
      active: false,
      x: 0,
      y: 0,
      alpha: 0,
      decay: 0.032,
    }));

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      salvoTimeoutsRef.current.forEach(clearTimeout);
    };
  }, []);

  // Update canvas size with devicePixelRatio cap (max 1.75 for mobile battery/GPU efficiency)
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    return () => window.removeEventListener("resize", resizeCanvas);
  }, [mounted, resizeCanvas]);

  // Adjust canvas z-index when scrolling past hero
  useEffect(() => {
    const handleScroll = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (window.scrollY > 200 && canvas.style.zIndex !== "60") {
        canvas.style.zIndex = "60";
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Find next inactive spark in pre-allocated pool (0 GC)
  const getInactiveSpark = useCallback((): SparkParticle | null => {
    const sparks = sparksRef.current;
    for (let i = 0; i < sparks.length; i++) {
      if (sparks[i] && !sparks[i].active) return sparks[i];
    }
    return null;
  }, []);

  // Find next inactive floral particle in pre-allocated pool (0 GC)
  const getInactiveFlower = useCallback((): FloralParticle | null => {
    const flowers = flowersRef.current;
    for (let i = 0; i < flowers.length; i++) {
      if (flowers[i] && !flowers[i].active) return flowers[i];
    }
    return null;
  }, []);

  // Detonate a rocket at its apex into Mode A (Sparks) or Mode B (Flowers / Pushpavarsha)
  const detonateRocket = useCallback((rocket: RocketParticle) => {
    rocket.active = false;
    const isMobile = window.innerWidth < 768;

    // Atmospheric Sky Flash
    const flashes = flashesRef.current;
    for (let i = 0; i < flashes.length; i++) {
      if (flashes[i] && !flashes[i].active) {
        flashes[i].active = true;
        flashes[i].x = rocket.x;
        flashes[i].y = rocket.y;
        flashes[i].alpha = rocket.mode === "flowers" ? 0.22 : 0.28;
        flashes[i].decay = 0.032;
        break;
      }
    }

    if (rocket.mode === "flowers") {
      // ==============================================================
      // MODE B: PUSHPAVARSHA (FLOWER BURST WITH 3-STAGE LIFECYCLE)
      // ==============================================================
      // Stage 1: Wide Canopy Spread (32 to 40 blooming flowers per rocket)
      const flowerCount = Math.floor(32 + Math.random() * 9);
      for (let i = 0; i < flowerCount; i++) {
        const flower = getInactiveFlower();
        if (!flower) break;

        flower.active = true;
        flower.x = rocket.x;
        flower.y = rocket.y;

        // Wide Horizontal Umbrella Spread (Balanced airy canopy spread & gentle petal rain):
        const isWebBeach = isBeachTheme && !isMobile;
        flower.vx = (Math.random() - 0.5) * (isWebBeach ? 20 : isBeachTheme ? 13 : 14);
        flower.vy = isWebBeach
          ? (-1.8 - Math.random() * 3.8)
          : isBeachTheme
            ? (-2.6 - Math.random() * 5.0)
            : (-2 - Math.random() * 6);
        flower.terminalVy = isWebBeach
          ? (2.6 + Math.random() * 1.6)
          : isBeachTheme
            ? (1.8 + Math.random() * 1.1)
            : (1.6 + Math.random() * 1.4);
        flower.uniqueFreq = 0.025 + Math.random() * 0.035;
        flower.uniquePhase = Math.random() * Math.PI * 2;

        flower.size = 20 + Math.random() * 16; // 20px to 36px
        flower.scale = 1.0;
        flower.alpha = 1.0;

        // Completely independent, gentle drift rotation (half clockwise, half counter-clockwise)
        flower.rotSpeed = (Math.random() - 0.5) * (isWebBeach ? 0.016 : 0.012);
        flower.rotation = Math.random() * Math.PI * 2;

        flower.age = 0;
        flower.maxAge = isWebBeach
          ? (190 + Math.floor(Math.random() * 45))
          : isBeachTheme
            ? (210 + Math.floor(Math.random() * 45))
            : (230 + Math.floor(Math.random() * 50));
        flower.progress = 0;
        flower.hasPoppedSparkles = false;
        flower.spriteIndex = Math.floor(Math.random() * activeBotanicalAssets.length);
      }

      // Plus 20 warm golden pollen sparkles for magical shimmer
      for (let p = 0; p < 20; p++) {
        const pollen = getInactiveSpark();
        if (!pollen) break;

        pollen.active = true;
        pollen.x = rocket.x;
        pollen.y = rocket.y;
        pollen.type = "pollen";
        pollen.spriteKey = Math.random() > 0.3 ? "gold" : "amber";
        pollen.colorHex = "#fde68a";
        pollen.size = isMobile ? 8 : 10;
        pollen.alpha = 0.95;
        pollen.decay = 0.016 + Math.random() * 0.008;
        pollen.drag = 0.94;
        pollen.gravity = 0.045;
        pollen.age = 0;
        pollen.trailCount = 0;

        const theta = Math.random() * Math.PI * 2;
        const speed = 2.0 + Math.random() * 3.5;
        pollen.vx = Math.cos(theta) * speed;
        pollen.vy = Math.sin(theta) * speed;
      }
    } else {
      // ==============================================================
      // MODE A: ROYAL SPARK FIRECRACKERS (OPENING SALVO)
      // ==============================================================
      const palette = activePalettes[rocket.paletteIndex % activePalettes.length];

      const burstCount = isMobile ? 90 : 130;
      const willowCount = Math.round(burstCount * 0.60);
      const coreCount = Math.round(burstCount * 0.25);
      const strobeCount = burstCount - willowCount - coreCount;

      // Outer Ring — High-Velocity Brocade Willow Trails (60%)
      for (let i = 0; i < willowCount; i++) {
        const spark = getInactiveSpark();
        if (!spark) break;

        spark.active = true;
        spark.x = rocket.x;
        spark.y = rocket.y;
        spark.type = "willow";
        spark.colorHex = palette.willowHex;
        spark.spriteKey = palette.willowSprite;
        spark.size = isMobile ? 12 : 15;
        spark.alpha = 1.0;
        spark.decay = 0.010 + Math.random() * 0.004;
        spark.drag = 0.958;
        spark.gravity = 0.085;
        spark.age = 0;
        spark.trailCount = 0;
        spark.trailIndex = 0;

        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(1 - 2 * Math.random());
        const speed = 5.5 + Math.random() * 4.0;
        spark.vx = speed * Math.sin(phi) * Math.cos(theta);
        spark.vy = speed * Math.sin(phi) * Math.sin(theta);
      }

      // Inner Core — Peony Color Heart (25%)
      for (let i = 0; i < coreCount; i++) {
        const spark = getInactiveSpark();
        if (!spark) break;

        spark.active = true;
        spark.x = rocket.x;
        spark.y = rocket.y;
        spark.type = "core";
        const coreKey = palette.coreColors[Math.floor(Math.random() * palette.coreColors.length)];
        spark.spriteKey = coreKey;
        spark.colorHex = palette.willowHex;
        spark.size = isMobile ? 14 : 18;
        spark.alpha = 1.0;
        spark.decay = 0.016 + Math.random() * 0.006;
        spark.drag = 0.94;
        spark.gravity = 0.06;
        spark.age = 0;
        spark.trailCount = 0;
        spark.trailIndex = 0;

        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(1 - 2 * Math.random());
        const speed = 2.5 + Math.random() * 2.3;
        spark.vx = speed * Math.sin(phi) * Math.cos(theta);
        spark.vy = speed * Math.sin(phi) * Math.sin(theta);
      }

      // Delayed Finale — "Time-Rain" Diamond Strobe Crackle (15%)
      for (let i = 0; i < strobeCount; i++) {
        const spark = getInactiveSpark();
        if (!spark) break;

        spark.active = true;
        spark.x = rocket.x;
        spark.y = rocket.y;
        spark.type = "strobe";
        spark.spriteKey = palette.strobeSprite;
        spark.colorHex = "#ffffff";
        spark.size = isMobile ? 12 : 16;
        spark.alpha = 1.0;
        spark.decay = 0.009 + Math.random() * 0.003;
        spark.drag = 0.95;
        spark.gravity = 0.075;
        spark.age = 0;
        spark.trailCount = 0;
        spark.trailIndex = 0;

        const theta = Math.random() * 2 * Math.PI;
        const phi = Math.acos(1 - 2 * Math.random());
        const speed = 3.5 + Math.random() * 2.5;
        spark.vx = speed * Math.sin(phi) * Math.cos(theta);
        spark.vy = speed * Math.sin(phi) * Math.sin(theta);
      }
    }
  }, [getInactiveSpark, getInactiveFlower, activePalettes, isBeachTheme]);

  // Main 60fps-normalized Animation Loop with Batched Path Rendering & Zero shadowBlur
  const runAnimationLoop = useCallback((timestamp?: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const now = typeof timestamp === "number" ? timestamp : performance.now();
    const elapsedMs = lastFrameTimeRef.current > 0 ? (now - lastFrameTimeRef.current) : 16.6667;
    lastFrameTimeRef.current = now;
    // Normalize physics step to 60fps so 120Hz/144Hz screens match 60Hz timing
    const dt = Math.min(2.2, Math.max(0.25, elapsedMs / 16.6667));

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;

    let activeCount = 0;

    // Clear canvas frame
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Atmospheric Sky Flashes
    const flashes = flashesRef.current;
    const flashSprite = flashSpriteRef.current;
    if (flashSprite) {
      for (let i = 0; i < flashes.length; i++) {
        const f = flashes[i];
        if (!f || !f.active) continue;
        f.alpha -= f.decay * dt;
        if (f.alpha <= 0) {
          f.active = false;
        } else {
          activeCount++;
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = f.alpha;
          ctx.drawImage(flashSprite, f.x - 220, f.y - 220, 440, 440);
          ctx.restore();
        }
      }
    }

    // 2. Update Rockets & Colour Plume Fountains
    const fountains = pyroFountainsRef.current;
    for (let i = 0; i < fountains.length; i++) {
      const ftn = fountains[i];
      if (!ftn || !ftn.active) continue;

      activeCount++;
      ftn.framesLeft -= dt;
      if (ftn.framesLeft <= 0) {
        ftn.active = false;
        continue;
      }

      const nozzleX = width * ftn.xRatio;
      const nozzleY = height * ftn.yRatio;
      const emitRate = isMobile ? 3.5 : 4.5;
      ftn.emitAccum += emitRate * dt;
      const emitCount = Math.floor(ftn.emitAccum);
      ftn.emitAccum -= emitCount;

      for (let k = 0; k < emitCount; k++) {
        const sp = getInactiveSpark();
        if (!sp) break;

        const baseSpeed = isMobile ? 10.5 : 13.5;
        const vyVal = -baseSpeed - Math.random() * 3.5;
        const subStep = (k + Math.random() * 0.5) / Math.max(1, emitCount);

        sp.active = true;
        sp.x = nozzleX + (Math.random() - 0.5) * (isMobile ? 12 : 16);
        // Interpolate along launch trajectory so there is zero vertical spacing
        sp.y = nozzleY + vyVal * subStep;
        sp.vx = (Math.random() - 0.5) * (isMobile ? 1.8 : 2.4);
        sp.vy = vyVal;
        sp.drag = 0.942;
        sp.gravity = 0.025;
        sp.alpha = 0.40 + Math.random() * 0.14;
        sp.decay = 0.0085 + Math.random() * 0.004;
        sp.size = isMobile ? (15 + Math.random() * 8) : (18 + Math.random() * 10);
        sp.spriteKey = Math.random() < 0.78 ? ftn.colorKey : ftn.accentKey;
        sp.type = "colorPlume";
        sp.colorHex = "#ffffff";
        sp.age = 0;
        sp.trailCount = 0;
      }
    }

    const rockets = rocketsRef.current;
    for (let i = 0; i < rockets.length; i++) {
      const r = rockets[i];
      if (!r || !r.active) continue;

      activeCount++;
      r.age += dt;
      const prevX = r.x;
      const prevY = r.y;
      r.vy += r.gravity * dt;
      r.y += r.vy * dt;
      // Sinusoidal horizontal Mach-wobble as rocket climbs
      r.x += (r.vx + Math.sin(r.age * 0.4 + r.phase) * 1.3) * dt;

      if (isBeachTheme) {
        // Beach Colour Shot Trail: dense interpolated gulal puffs along climb path (zero fire sparks)
        const gulalKey = BEACH_GULAL_COLORS[r.paletteIndex % BEACH_GULAL_COLORS.length];
        const steps = isMobile ? 3 : 4;
        for (let p = 0; p < steps; p++) {
          const puff = getInactiveSpark();
          if (!puff) break;

          const t = (p + 0.5) / steps;
          puff.active = true;
          puff.x = prevX + (r.x - prevX) * t + (Math.random() - 0.5) * 4;
          puff.y = prevY + (r.y - prevY) * t + (Math.random() - 0.5) * 4;
          puff.vx = (Math.random() - 0.5) * 0.75;
          puff.vy = Math.random() * 0.65 + 0.15;
          puff.drag = 0.92;
          puff.gravity = 0.01;
          puff.alpha = 0.42 + Math.random() * 0.14;
          puff.decay = 0.012 + Math.random() * 0.004;
          puff.size = isMobile ? (12 + Math.random() * 6) : (14 + Math.random() * 8);
          puff.spriteKey = gulalKey;
          puff.type = "colorPlume";
          puff.colorHex = "#ffffff";
          puff.age = 0;
          puff.trailCount = 0;
        }
      } else {
        for (let p = 0; p < 3; p++) {
          const propSpark = getInactiveSpark();
          if (propSpark) {
            propSpark.active = true;
            propSpark.x = r.x + (Math.random() - 0.5) * 4;
            propSpark.y = r.y + (Math.random() - 0.5) * 4;
            propSpark.vx = (Math.random() - 0.5) * 1.8;
            propSpark.vy = Math.random() * 2.8 + 1.6; // Downward ejection
            propSpark.drag = 0.94;
            propSpark.gravity = 0.05;
            propSpark.alpha = 0.95;
            propSpark.decay = 0.045; // Rapid fade
            propSpark.size = 8;
            propSpark.spriteKey = Math.random() > 0.4 ? "gold" : "amber";
            propSpark.type = "propellant";
            propSpark.age = 0;
            propSpark.trailCount = 0;
          }
        }
      }

      // Detonation check: reached apex target or vertical velocity stalling
      if (r.y <= r.targetY || r.vy >= -0.5) {
        detonateRocket(r);
      }
    }

    // 3. Batched Path Rendering for Weeping-Willow Trails
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";

    const sparks = sparksRef.current;
    const trailColors = ["#fde68a", "#fda4af", "#a7f3d0", "#93c5fd", "#FFE2B8", "#fecdd3", "#a5f3fc"];

    for (let c = 0; c < trailColors.length; c++) {
      const color = trailColors[c];
      let hasPaths = false;

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (!s || !s.active || s.type !== "willow" || s.colorHex !== color || s.trailCount < 2) continue;

        if (!hasPaths) {
          ctx.strokeStyle = color;
          ctx.beginPath();
          hasPaths = true;
        }

        const start = (s.trailIndex - s.trailCount + 5) % 5;
        ctx.moveTo(s.trailX[start], s.trailY[start]);
        for (let k = 1; k < s.trailCount; k++) {
          const idx = (start + k) % 5;
          ctx.lineTo(s.trailX[idx], s.trailY[idx]);
        }
        ctx.lineTo(s.x, s.y);
      }

      if (hasPaths) {
        ctx.stroke();
      }
    }
    ctx.restore();

    // 4A. Update & Render Colour Plumes (Soft Matte Daytime Pigment via source-over)
    const sprites = spritesRef.current;
    if (isBeachTheme) {
      ctx.save();
      ctx.globalCompositeOperation = "source-over";

      // Draw rising colour-shot tips using gulal colour plume instead of fire head
      for (let i = 0; i < rockets.length; i++) {
        const r = rockets[i];
        if (!r || !r.active) continue;
        const gulalKey = BEACH_GULAL_COLORS[r.paletteIndex % BEACH_GULAL_COLORS.length];
        const gulalSpr = sprites[gulalKey];
        if (gulalSpr) {
          ctx.globalAlpha = 0.85;
          ctx.drawImage(gulalSpr, r.x - 11, r.y - 11, 22, 22);
        }
      }

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        if (!s || !s.active || s.type !== "colorPlume") continue;

        activeCount++;
        s.age += dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0) {
          s.active = false;
          continue;
        }

        const dragFactor = Math.pow(s.drag, dt);
        s.vx *= dragFactor;
        s.vy *= dragFactor;
        s.vy += s.gravity * dt;
        s.x += (s.vx + Math.sin(s.age * 0.12 + s.id) * 0.28) * dt;
        s.y += s.vy * dt;
        s.size += 0.20 * dt;

        const spr = sprites[s.spriteKey] || sprites["gulalMagenta"];
        if (spr) {
          ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));
          const half = s.size * 0.5;
          ctx.drawImage(spr, s.x - half, s.y - half, s.size, s.size);
        }
      }
      ctx.restore();
    }

    // 4B. Update & Render Luminous Sparks & Pollen (GPU Texture Blit via lighter)
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Draw fire rocket heads only on non-beach themes
    if (!isBeachTheme) {
      for (let i = 0; i < rockets.length; i++) {
        const r = rockets[i];
        if (!r || !r.active) continue;
        const goldSpr = sprites["gold"];
        const whiteSpr = sprites["white"];
        if (goldSpr) {
          ctx.globalAlpha = 1.0;
          ctx.drawImage(goldSpr, r.x - 12, r.y - 12, 24, 24);
        }
        if (whiteSpr) {
          ctx.drawImage(whiteSpr, r.x - 6, r.y - 6, 12, 12);
        }
      }
    }

    // Draw all active glow sparks, pollen, and magic fairy dust
    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      if (!s || !s.active || s.type === "colorPlume") continue;

      activeCount++;
      s.age += dt;
      s.alpha -= s.decay * dt;

      if (s.alpha <= 0) {
        s.active = false;
        continue;
      }

      // Record trail history for weeping willow sparks
      if (s.type === "willow") {
        s.trailX[s.trailIndex] = s.x;
        s.trailY[s.trailIndex] = s.y;
        s.trailIndex = (s.trailIndex + 1) % 5;
        if (s.trailCount < 5) s.trailCount++;
      }

      // Physics: Stokes' air drag & gravity
      const dragFactor = Math.pow(s.drag, dt);
      s.vx *= dragFactor;
      s.vy *= dragFactor;
      s.vy += s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      let spr = sprites[s.spriteKey] || sprites["gold"];
      let drawSize = s.size;
      let displayAlpha = s.alpha;

      // Twinkling shimmer for magic pollen & fairy dust
      if (s.type === "pollen") {
        displayAlpha = s.alpha * (0.65 + 0.35 * Math.sin(s.age * 1.5));
      }

      // Delayed Finale: "Time-Rain" Diamond Strobe Crackle in final 35% of life
      if (s.type === "strobe" && s.alpha < 0.35) {
        const shimmer = Math.sin(s.age * 2.2 + s.id);
        if (shimmer > 0.65) {
          spr = sprites["white"];
          displayAlpha = 1.0;
          drawSize = s.size * 1.35;
        } else {
          displayAlpha = s.alpha * 0.35;
        }
      }

      ctx.globalAlpha = Math.max(0, Math.min(1, displayAlpha));
      const half = drawSize * 0.5;
      ctx.drawImage(spr, s.x - half, s.y - half, drawSize, drawSize);
    }
    ctx.restore();

    // 5. Update and Render Pushpavarsha Flowers with 3-Stage Lifecycle
    // (Spread Wide -> Parachute Rain Fall -> Sparkle Pop Vanish)
    const flowers = flowersRef.current;
    const flowerSprites = flowerSpritesRef.current;

    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      if (!f || !f.active) continue;

      activeCount++;
      f.age += dt;
      f.progress = Math.min(1.0, f.age / f.maxAge);

      // --- Stage 1 & 2: Wide Spread & Parachute Rain Fall ---
      // Smooth horizontal air drag & gentle settling into parachute glide
      const isWebBeach = isBeachTheme && !isMobile;
      const horizDrag = Math.pow(isWebBeach ? 0.955 : 0.94, dt);
      const settleRate = isBeachTheme ? (isWebBeach ? 0.055 : 0.048) : 0.06;
      f.vx *= horizDrag;
      // Smoothly accelerate downward to individual terminal fall speed
      f.vy += (f.terminalVy - f.vy) * (1 - Math.pow(1 - settleRate, dt));
      // Tiny independent air drift (unique frequency & phase per flower)
      f.x += (f.vx + Math.sin(f.age * f.uniqueFreq + f.uniquePhase) * 0.45) * dt;
      f.y += f.vy * dt;
      // Completely independent, very slow drift rotation (never in sync)
      f.rotation += f.rotSpeed * dt;

      // --- Stage 2 & 3: Stay 100% Solid & Vibrant, then Sparkle Pop Vanish ---
      if (f.progress < 0.82) {
        // Stay 100% Solid & Vibrant the entire fall down the screen
        f.scale = 1.0;
        f.alpha = 1.0;
      } else {
        // Quick scale-down & fade over final 18% of life (~0.45s)
        const t = (f.progress - 0.82) / 0.18;
        f.scale = Math.max(0, 1.0 - t);
        f.alpha = Math.max(0, 1.0 - t);

        // Burst into Golden & Rose Micro-Sparkles on Vanish
        if (!f.hasPoppedSparkles) {
          f.hasPoppedSparkles = true;
          const sparkleCount = Math.floor(6 + Math.random() * 3); // 6 to 8 sparkles
          for (let s = 0; s < sparkleCount; s++) {
            const sp = getInactiveSpark();
            if (!sp) break;

            sp.active = true;
            sp.x = f.x + (Math.random() - 0.5) * 8;
            sp.y = f.y + (Math.random() - 0.5) * 8;
            sp.type = "pollen";
            const rVal = Math.random();
            sp.spriteKey = rVal < 0.45 ? "gold" : (rVal < 0.75 ? "white" : "rose");
            sp.colorHex = sp.spriteKey === "gold" ? "#fde68a" : (sp.spriteKey === "white" ? "#ffffff" : "#fda4af");
            sp.size = isMobile ? 7 : 10;
            sp.alpha = 1.0;
            sp.decay = 0.042; // ~400ms fadeout
            sp.drag = 0.94;
            sp.gravity = 0.02;

            const sAngle = Math.random() * Math.PI * 2;
            const sSpeed = 0.8 + Math.random() * 1.4; // 0.8 to 2.2
            sp.vx = Math.cos(sAngle) * sSpeed;
            sp.vy = Math.sin(sAngle) * sSpeed - 0.3;
            sp.age = 0;
            sp.trailCount = 0;
          }
        }
      }

      // Check expiry
      if (f.alpha < 0.01 || f.progress >= 1.0) {
        f.active = false;
        continue;
      }

      // Render botanical sprite at natural 1:1 aspect ratio (NO squashing, NO tilt3DX/tilt3DY)
      const spr = flowerSprites[f.spriteIndex];
      if (spr) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over"; // Natural botanical rendering
        ctx.globalAlpha = Math.max(0, Math.min(1, f.alpha));
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.scale(f.scale, f.scale); // Uniform scale, no 3D squash
        const halfSize = f.size * 0.5;
        ctx.drawImage(spr, -halfSize, -halfSize, f.size, f.size);
        ctx.restore();
      }
    }

    // 6. Conditional Auto-Sleep Architecture (0% Idle CPU/GPU/Battery cost)
    if (activeCount > 0) {
      animFrameIdRef.current = requestAnimationFrame(runAnimationLoop);
    } else {
      isSleepingRef.current = true;
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
      ctx.clearRect(0, 0, width, height);
      if (canvasRef.current) {
        canvasRef.current.style.visibility = "hidden";
      }
    }
  }, [detonateRocket, getInactiveSpark, isBeachTheme]);

  // Wake up animation loop on launch
  const wakeUpEngine = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.style.visibility = "visible";
    }
    if (isSleepingRef.current) {
      isSleepingRef.current = false;
      lastFrameTimeRef.current = performance.now();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = requestAnimationFrame(runAnimationLoop);
    }
  }, [runAnimationLoop]);

  // Launch a single rocket into the active pool with mode support
  const launchSingleRocket = useCallback((
    mode: "sparks" | "flowers" = "flowers",
    isPalaceHorizon = false,
    options?: { xRatio?: number; targetYRatio?: number }
  ) => {
    const rockets = rocketsRef.current;
    let available: RocketParticle | null = null;
    for (let i = 0; i < rockets.length; i++) {
      if (rockets[i] && !rockets[i].active) {
        available = rockets[i];
        break;
      }
    }
    if (!available) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    available.active = true;
    available.mode = mode;
    available.x = options?.xRatio !== undefined
      ? w * options.xRatio
      : w * (0.18 + Math.random() * 0.64);

    if (isPalaceHorizon) {
      // Rise from lower horizon of hero section
      available.y = h * (0.68 + Math.random() * 0.12);
      available.targetY = h * (options?.targetYRatio ?? (0.15 + Math.random() * 0.20));
    } else {
      // Rise from bottom edge of current viewport
      available.y = h + 12;
      // Apex between 18% to 35% from top of viewport
      available.targetY = h * (0.18 + Math.random() * 0.17);
    }

    const deltaH = available.y - available.targetY;
    available.gravity = isBeachTheme ? 0.22 : 0.15;
    available.vy = -Math.sqrt(2 * available.gravity * deltaH) * (isBeachTheme ? 1.06 : 1.05);
    available.vx = (Math.random() - 0.5) * 0.8;
    available.age = 0;
    available.phase = Math.random() * Math.PI * 2;
    available.paletteIndex = Math.floor(Math.random() * activePalettes.length);

    wakeUpEngine();
  }, [wakeUpEngine, activePalettes, isBeachTheme]);

  // Listen for "shadi:auto-palace-fireworks" custom event dispatched when curtains part
  useEffect(() => {
    const handleAutoPalaceFireworks = () => {
      const canvas = canvasRef.current;
      if (canvas && window.scrollY < 200) {
        canvas.style.zIndex = "15";
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        const reducedEndTimeout = setTimeout(() => {
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("shadi:firecrackers-completed"));
          }
        }, 1200);
        salvoTimeoutsRef.current.push(reducedEndTimeout);
        return;
      }

      if (isBeachTheme) {
        // Beach Celebration: Graceful Rising Colour Plumes framing the couple + Choreographed Pushpavarsha
        const fountainConfigs = [
          { xRatio: 0.11, colorKey: "gulalCoral", accentKey: "gulalPeach" },
          { xRatio: 0.25, colorKey: "gulalSaffron", accentKey: "gulalCoral" },
          { xRatio: 0.75, colorKey: "gulalAqua", accentKey: "gulalViolet" },
          { xRatio: 0.89, colorKey: "gulalMagenta", accentKey: "gulalPeach" },
        ];
        const fountains = pyroFountainsRef.current;
        for (let i = 0; i < fountainConfigs.length && i < fountains.length; i++) {
          fountains[i].active = true;
          fountains[i].xRatio = fountainConfigs[i].xRatio;
          fountains[i].yRatio = 0.94;
          fountains[i].framesLeft = 170; // ~2.8s gentle colour plume fountain
          fountains[i].emitAccum = 0;
          fountains[i].colorKey = fountainConfigs[i].colorKey;
          fountains[i].accentKey = fountainConfigs[i].accentKey;
        }
        wakeUpEngine();

        const flowerSalvo = [
          { xRatio: 0.22, delay: 0, targetYRatio: 0.19 },
          { xRatio: 0.50, delay: 380, targetYRatio: 0.16 },
          { xRatio: 0.78, delay: 780, targetYRatio: 0.20 },
          { xRatio: 0.35, delay: 1250, targetYRatio: 0.22 },
          { xRatio: 0.65, delay: 1750, targetYRatio: 0.21 },
          { xRatio: 0.50, delay: 2300, targetYRatio: 0.17 },
        ];
        flowerSalvo.forEach((shot) => {
          const timeoutId = setTimeout(() => {
            launchSingleRocket("flowers", true, {
              xRatio: shot.xRatio,
              targetYRatio: shot.targetYRatio,
            });
          }, shot.delay);
          salvoTimeoutsRef.current.push(timeoutId);
        });
      } else {
        PALACE_SALVO_DELAYS.forEach((delay) => {
          const timeoutId = setTimeout(() => {
            launchSingleRocket("sparks", true);
          }, delay);
          salvoTimeoutsRef.current.push(timeoutId);
        });
      }

      // Salvo finishes after sparks/petals settle (~5.6s)
      const salvoEndTimeout = setTimeout(() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("shadi:firecrackers-completed"));
        }
      }, 5600);
      salvoTimeoutsRef.current.push(salvoEndTimeout);
    };

    window.addEventListener("shadi:auto-palace-fireworks", handleAutoPalaceFireworks);
    return () => {
      window.removeEventListener("shadi:auto-palace-fireworks", handleAutoPalaceFireworks);
    };
  }, [launchSingleRocket, wakeUpEngine, isBeachTheme]);

  // Triggered on button click: increment counter, haptic feedback, launch Pushpavarsha flower rockets
  const handleBlessingTap = () => {
    // 1. Mobile haptic feedback
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate([15, 30]);
      } catch {
        // Ignore unsupported permissions
      }
    }

    // 2. Increment live blessings counter & scale pop
    const nextCount = blessings + 1;
    setBlessings(nextCount);
    setIsCounterPopped(true);
    setTimeout(() => setIsCounterPopped(false), 240);

    // 3. Trigger tap shockwave ring
    setShockwaveKey((prev) => prev + 1);

    // 4. Spawn floating +1 blessing feedback tag drifting into the air
    const newId = Date.now() + Math.random();
    const blessingIcons = ["+1 🌸", "+1 🌹", "+1 🌺", "+1 💐", "+1 ✨"];
    const randomText = blessingIcons[Math.floor(Math.random() * blessingIcons.length)];
    const randomX = (Math.random() - 0.5) * 44;
    setFloatingBlessings((prev) => [...prev.slice(-5), { id: newId, x: randomX, text: randomText }]);
    setTimeout(() => {
      setFloatingBlessings((prev) => prev.filter((item) => item.id !== newId));
    }, 1100);

    try {
      localStorage.setItem(storageKey, nextCount.toString());
    } catch {
      // Ignore storage errors
    }

    // 3. Sync to Supabase so EVERYONE across the globe receives the increment
    if (shouldSyncBlessings && weddingSlug) {
      fetch("/api/wedding-analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: weddingSlug, event: "blessing" }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.blessings === "number") {
            const serverTotal = baseOffset + data.blessings;
            setBlessings((prev) => {
              const fresh = Math.max(prev, serverTotal);
              try {
                localStorage.setItem(storageKey, fresh.toString());
              } catch {}
              return fresh;
            });
          }
        })
        .catch(() => {});
    }

    // 4. Ensure canvas is in foreground (z-60) for gallery viewport
    if (canvasRef.current) {
      canvasRef.current.style.zIndex = "60";
    }

    // 5. Schedule 5 staggered Pushpavarsha flower rockets at [0, 180, 360, 550, 750] ms
    BLESSING_SALVO_DELAYS.forEach((delay) => {
      const timeoutId = setTimeout(() => {
        launchSingleRocket("flowers", false);
      }, delay);
      salvoTimeoutsRef.current.push(timeoutId);
    });
  };

  return (
    <>
      {/* Scoped CSS Keyframes for Sacred Pushpavarsha Affordance */}
      <style>{`
        /* 1. Divine Ambient Halo Pulse behind Button */
        @keyframes blessingHaloPulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.35;
          }
          50% {
            transform: scale(1.14);
            opacity: 0.65;
          }
        }

        /* 2. Sacred Heartbeat Breathing Affordance on Pill */
        @keyframes blessingHeartbeatPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 0 25px rgba(253, 230, 138, 0.25), 0 8px 32px rgba(0, 0, 0, 0.6);
          }
          16% {
            transform: scale(1.035);
            box-shadow: 0 0 35px rgba(253, 230, 138, 0.45), 0 0 15px rgba(225, 29, 72, 0.25), 0 10px 36px rgba(0, 0, 0, 0.7);
          }
          26% {
            transform: scale(0.99);
            box-shadow: 0 0 22px rgba(253, 230, 138, 0.2), 0 8px 30px rgba(0, 0, 0, 0.6);
          }
          36% {
            transform: scale(1.018);
            box-shadow: 0 0 30px rgba(253, 230, 138, 0.35), 0 0 10px rgba(225, 29, 72, 0.2);
          }
          46% {
            transform: scale(1);
            box-shadow: 0 0 25px rgba(253, 230, 138, 0.25), 0 8px 32px rgba(0, 0, 0, 0.6);
          }
        }

        /* 3. Golden Touchpoint Ripple (Fingertip tap affordance) */
        @keyframes blessingTouchRipple {
          0% {
            transform: scale(0.65);
            opacity: 0.95;
          }
          65% {
            transform: scale(1.6);
            opacity: 0.25;
          }
          100% {
            transform: scale(2.0);
            opacity: 0;
          }
        }

        /* 4. Sacred Blooming Flower Sway & 3D Tilt */
        @keyframes sacredFlowerSway {
          0%, 100% {
            transform: rotate(-6deg) translateY(-1px) scale(1);
          }
          50% {
            transform: rotate(6deg) translateY(1.5px) scale(1.15);
          }
        }

        /* 5. Floating +1 Blessing Tag Eruption */
        @keyframes floatBlessingUp {
          0% {
            transform: translateY(0) scale(0.85);
            opacity: 0;
          }
          20% {
            transform: translateY(-14px) scale(1.15);
            opacity: 1;
          }
          80% {
            transform: translateY(-46px) scale(1.05);
            opacity: 0.9;
          }
          100% {
            transform: translateY(-70px) scale(0.9);
            opacity: 0;
          }
        }

        /* 6. Tap Shockwave Ring on Button Click */
        @keyframes tapShockwaveRing {
          0% {
            transform: scale(0.95);
            opacity: 0.9;
            border-color: rgba(253, 230, 138, 0.95);
          }
          100% {
            transform: scale(1.35);
            opacity: 0;
            border-color: rgba(225, 29, 72, 0);
          }
        }

        /* 7. Ambient Drifting Petals around Pill */
        @keyframes floatPetalLeft {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.45;
          }
          50% {
            transform: translate(-8px, -14px) rotate(-22deg);
            opacity: 0.85;
          }
        }

        @keyframes floatPetalRight {
          0%, 100% {
            transform: translate(0, 0) rotate(0deg);
            opacity: 0.4;
          }
          50% {
            transform: translate(8px, -16px) rotate(26deg);
            opacity: 0.8;
          }
        }

        @keyframes floatPetalSparkle {
          0%, 100% {
            transform: translateY(0) scale(0.9);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-10px) scale(1.2);
            opacity: 0.9;
          }
        }

        /* 8. Metallic Gold Sheen Sweep */
        @keyframes goldSheenSweep {
          0% {
            background-position: -200% center;
          }
          100% {
            background-position: 200% center;
          }
        }

        @keyframes sheenSweep {
          0% {
            transform: translateX(-160%) skewX(-25deg);
          }
          25%, 100% {
            transform: translateX(260%) skewX(-25deg);
          }
        }
      `}</style>

      {/* Sacred Pushpavarsha Interactive Pill Button */}
      <div className="relative flex flex-col items-center justify-center select-none py-2 my-2">
        {/* Floating Blessing Badges (+1 🌸, +1 🌹, etc.) drifting up when clicked */}
        <div className="absolute inset-0 pointer-events-none overflow-visible flex justify-center items-center">
          {floatingBlessings.map((b) => (
            <div
              key={b.id}
              className="absolute pointer-events-none z-50 font-serif font-bold text-sm tracking-wide text-[#fde68a] select-none whitespace-nowrap drop-shadow-[0_0_12px_rgba(253,230,138,0.9)]"
              style={{
                left: `calc(50% + ${b.x}px)`,
                top: "10px",
                animation: "floatBlessingUp 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards",
              }}
            >
              {b.text}
            </div>
          ))}
        </div>

        {/* Ambient Drifting Rose & Lotus Petals around the Pill */}
        <div
          className="absolute pointer-events-none left-1 sm:-left-8 top-1 text-sm select-none"
          style={{ animation: "floatPetalLeft 4.5s ease-in-out infinite" }}
        >
          🌸
        </div>
        <div
          className="absolute pointer-events-none right-1 sm:-right-8 top-2 text-sm select-none"
          style={{ animation: "floatPetalRight 4s ease-in-out infinite 0.8s" }}
        >
          {isBeachTheme ? "🌺" : "🌹"}
        </div>
        <div
          className="absolute pointer-events-none right-6 -top-2 text-[10px] text-[#fde68a] select-none"
          style={{ animation: "floatPetalSparkle 3.2s ease-in-out infinite 1.5s" }}
        >
          ✦
        </div>
        <div
          className="absolute pointer-events-none left-8 -top-1 text-[10px] text-[#fde68a] select-none"
          style={{ animation: "floatPetalSparkle 3.6s ease-in-out infinite 0.5s" }}
        >
          ✦
        </div>

        {/* Divine Ambient Halo behind Pill */}
        <div
          className="absolute -inset-2.5 rounded-full pointer-events-none blur-xl"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(253, 230, 138, 0.35) 0%, rgba(225, 29, 72, 0.25) 50%, transparent 75%)",
            animation: "blessingHaloPulse 3.4s ease-in-out infinite",
          }}
        />

        {/* Click Shockwave Ring */}
        {shockwaveKey > 0 && (
          <div
            key={shockwaveKey}
            className="absolute inset-0 rounded-full border-2 border-[#fde68a] pointer-events-none"
            style={{ animation: "tapShockwaveRing 0.75s ease-out forwards" }}
          />
        )}

        {/* Primary Interactive Pill Button */}
        <button
          type="button"
          onClick={handleBlessingTap}
          aria-label={`Tap to shower blessings on the couple. Current count: ${blessings.toLocaleString("en-US")}`}
          className={`relative group overflow-hidden px-5 py-2.5 sm:px-6 sm:py-3 rounded-full ${
            isBeachTheme
              ? "bg-gradient-to-r from-[#091922]/90 via-[#0e272f]/90 to-[#091922]/90 border-[#FFE2B8]/55 hover:border-[#FFE2B8]/95"
              : "bg-gradient-to-r from-[#14182e]/90 via-[#0d1224]/90 to-[#14182e]/90 border-[#fde68a]/50 hover:border-[#fde68a]/90"
          } backdrop-blur-xl border text-[#fff8dc] font-serif text-xs md:text-sm tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer select-none flex items-center gap-2.5 hover:scale-[1.03] active:scale-95 shadow-[0_0_25px_rgba(253,230,138,0.25),0_8px_32px_rgba(0,0,0,0.6)]`}
          style={{
            animation: "blessingHeartbeatPulse 3.4s ease-in-out infinite",
          }}
        >
          {/* Subtle diagonal metallic gold sheen sweep across button surface */}
          <span
            className="absolute inset-0 pointer-events-none -translate-x-[150%] skew-x-[-25deg] bg-gradient-to-r from-transparent via-[#fde68a]/35 to-transparent animate-[sheenSweep_3.5s_infinite_ease-in-out]"
            aria-hidden="true"
          />

          {/* Golden Touchpoint / Tap Affordance Cue (Ripple + Contact Dot) */}
          <div className="relative flex items-center justify-center -ml-1">
            <div
              className="absolute w-6 h-6 rounded-full border border-[#fde68a]/80 pointer-events-none"
              style={{ animation: "blessingTouchRipple 2.2s ease-out infinite" }}
            />
            {/* Blooming Flower Motif with 3D Sway */}
            <span
              className="text-base sm:text-lg select-none drop-shadow-[0_0_8px_rgba(253,230,138,0.7)] flex items-center justify-center"
              style={{ animation: "sacredFlowerSway 3s ease-in-out infinite" }}
            >
              🌸
            </span>
          </div>

          {/* Shimmering Golden Typography */}
          <span
            className="font-semibold tracking-[0.16em] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] whitespace-nowrap"
            style={{
              background:
                "linear-gradient(90deg, #fff8dc 0%, #fde68a 35%, #ffffff 55%, #fde68a 75%, #fff8dc 100%)",
              backgroundSize: "200% auto",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "goldSheenSweep 4s linear infinite",
            }}
          >
            {language === "hi" ? "पुष्प वर्षा करें" : "Tap to Shower Blessings"}
          </span>

          {/* Elegant dot separator */}
          <span className="text-[#fde68a]/60 select-none text-xs">
            •
          </span>

          {/* Compact live counter badge with scale pop */}
          <span
            className={`text-[#fde68a] font-semibold tabular-nums tracking-wider drop-shadow-[0_0_10px_rgba(253,230,138,0.6)] transition-all duration-200 ${
              isCounterPopped ? "scale-125 text-[#ffffff] drop-shadow-[0_0_15px_#ffffff]" : "scale-100"
            }`}
          >
            {blessings.toLocaleString("en-US")}
          </span>
        </button>
      </div>

      {/* Full-viewport Hardware-Accelerated Fireworks Canvas via React Portal (0% idle cost) */}
      {mounted &&
        createPortal(
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-[60] w-full h-full"
            style={{ visibility: "hidden" }}
          />,
          document.body
        )}
    </>
  );
}
