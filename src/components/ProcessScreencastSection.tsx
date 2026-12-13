"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import {
  MapPin,
  ArrowRight,
  Check,
  Share2,
  Lock,
  Pause,
  Play,
  Sparkles,
  Smartphone,
  ChevronDown,
  ShieldCheck,
  Navigation,
} from "lucide-react";

interface Milestone {
  id: number;
  stepNumber: string;
  shortLabel: string;
  previewBadge: string;
  previewUrl: string;
  title: string;
  subtitle: string;
  highlight: string;
}

const MILESTONES: Milestone[] = [
  {
    id: 0,
    stepNumber: "STEP 1 OF 3",
    shortLabel: "1. Theme",
    previewBadge: "Screen Preview · Step 1: Pick Theme",
    previewUrl: "shadiwalacard.com/cart",
    title: "Pick Design & Unlock",
    subtitle: "Choose a theme, verify phone OTP, and unlock instant access.",
    highlight: "One-time pay • Zero subscription",
  },
  {
    id: 1,
    stepNumber: "STEP 2 OF 3",
    shortLabel: "2. Details",
    previewBadge: "Screen Preview · Step 2: Details & GPS",
    previewUrl: "shadiwalacard.com/form",
    title: "Fill Details & Photos",
    subtitle: "Add couple names, Google Maps venue pin, and photos easily.",
    highlight: "1-Tap GPS + Hindi/English ready",
  },
  {
    id: 2,
    stepNumber: "STEP 3 OF 3",
    shortLabel: "3. Share",
    previewBadge: "Screen Preview · Step 3: Share & Edit",
    previewUrl: "aditya-ananya.shadiwalacard.com",
    title: "Share & Edit Anytime",
    subtitle: "Send your custom link on WhatsApp and tweak details anytime.",
    highlight: "Unlimited shares • Private edit link",
  },
];

const PHASE_DURATION = 3800;
const TOTAL_STEPS = MILESTONES.length;

interface ProcessScreencastProps {
  videoSrc?: string;
}

export default function ProcessScreencastSection({ videoSrc }: ProcessScreencastProps) {
  const [activePhase, setActivePhase] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [liveStatus, setLiveStatus] = useState<string>("");

  const trackRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const activePhaseRef = useRef<number>(0);
  const isFirstRenderRef = useRef<boolean>(true);
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const programmaticTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activePhaseRef.current = activePhase;
  }, [activePhase]);

  // Respect system reduced-motion preference on auto-play mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) {
        setIsAutoPlaying(false);
      }
    }
  }, []);

  // Center the active card horizontally within the carousel track (without scrolling the page)
  const scrollTrackToPhase = useCallback((index: number) => {
    const container = trackRef.current;
    if (!container) return;
    if (container.scrollWidth <= container.clientWidth + 4) return;

    const targetCard = container.children[index] as HTMLElement | undefined;
    if (!targetCard) return;

    const targetLeft =
      targetCard.offsetLeft - (container.clientWidth - targetCard.clientWidth) / 2;

    isProgrammaticScrollRef.current = true;
    if (programmaticTimerRef.current) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, 550);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, []);

  // Sync horizontal scroll position strictly whenever activePhase changes (never inside a state updater)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    scrollTrackToPhase(activePhase);
  }, [activePhase, scrollTrackToPhase]);

  // Auto-advance timer strictly 1 -> 2 -> 3 -> 1 (StrictMode-safe)
  useEffect(() => {
    if (videoSrc || !isAutoPlaying) return;

    let elapsed = 0;
    const tickMs = 50;

    const timer = window.setInterval(() => {
      elapsed += tickMs;
      if (elapsed >= PHASE_DURATION) {
        window.clearInterval(timer);
        setProgress(0);
        setActivePhase((activePhase + 1) % TOTAL_STEPS);
      } else {
        setProgress((elapsed / PHASE_DURATION) * 100);
      }
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [isAutoPlaying, videoSrc, activePhase]);

  // Keep user-initiated horizontal swipes in sync with the preview below
  useEffect(() => {
    const container = trackRef.current;
    if (!container) return;

    let fallbackTimer: number | null = null;

    const syncNearestCard = () => {
      if (isProgrammaticScrollRef.current) return;
      if (container.scrollWidth <= container.clientWidth + 4) return;

      const viewportCenter = container.scrollLeft + container.clientWidth / 2;
      let nearestIndex = 0;
      let minDist = Infinity;

      Array.from(container.children).forEach((child, idx) => {
        const el = child as HTMLElement;
        const cardCenter = el.offsetLeft + el.clientWidth / 2;
        const dist = Math.abs(viewportCenter - cardCenter);
        if (dist < minDist) {
          minDist = dist;
          nearestIndex = idx;
        }
      });

      if (nearestIndex !== activePhaseRef.current) {
        setActivePhase(nearestIndex);
        setIsAutoPlaying(false);
        setProgress(0);
        const item = MILESTONES[nearestIndex];
        if (item) {
          setLiveStatus(`Step ${nearestIndex + 1} of ${TOTAL_STEPS}: ${item.title}`);
        }
      }
    };

    const supportsScrollEnd = "onscrollend" in window;
    const handleScrollFallback = () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(syncNearestCard, 120);
    };

    if (supportsScrollEnd) {
      container.addEventListener("scrollend", syncNearestCard, { passive: true });
    } else {
      container.addEventListener("scroll", handleScrollFallback, { passive: true });
    }

    return () => {
      if (supportsScrollEnd) {
        container.removeEventListener("scrollend", syncNearestCard);
      } else {
        container.removeEventListener("scroll", handleScrollFallback);
      }
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, []);

  const handleSelectStep = (index: number, pauseAuto = true) => {
    setActivePhase(index);
    setProgress(0);
    if (pauseAuto) {
      setIsAutoPlaying(false);
    }
    scrollTrackToPhase(index);
    const item = MILESTONES[index];
    if (item) {
      setLiveStatus(`Step ${index + 1} of ${TOTAL_STEPS}: ${item.title}`);
    }
    if (videoRef.current && videoRef.current.duration) {
      videoRef.current.currentTime = (index / TOTAL_STEPS) * videoRef.current.duration;
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (index + 1) % TOTAL_STEPS;
      handleSelectStep(next, true);
      document.getElementById(`sf-process-tab-${next}`)?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (index - 1 + TOTAL_STEPS) % TOTAL_STEPS;
      handleSelectStep(prev, true);
      document.getElementById(`sf-process-tab-${prev}`)?.focus();
    }
  };

  const scrollToCollection = () => {
    const el = document.getElementById("sf-collection");
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
    }
  };

  const currentMilestone = MILESTONES[activePhase];

  return (
    <section
      id="sf-how"
      aria-labelledby="sf-how-heading"
      className="sf-content-lazy"
      style={{
        position: "relative",
        background: "linear-gradient(180deg, #070305 0%, #100509 48%, #050505 100%)",
        padding: "clamp(42px, 5.5vh, 84px) 16px clamp(46px, 6vh, 88px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <style>{`
        .sf-process-track {
          display: flex;
          gap: 14px;
          width: 100%;
          max-width: 920px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          overscroll-behavior-x: contain;
          touch-action: manipulation;
          padding-block: 4px 6px;
          padding-inline: max(16px, calc(50% - 140px));
          scrollbar-width: none;
          -ms-overflow-style: none;
          -webkit-overflow-scrolling: touch;
        }
        .sf-process-track::-webkit-scrollbar {
          display: none;
        }
        .sf-process-card {
          flex: 0 0 280px;
          scroll-snap-align: center;
          touch-action: manipulation;
        }
        @media (min-width: 900px) {
          .sf-process-track {
            justify-content: center;
            overflow-x: visible;
            padding-inline: 0;
          }
          .sf-process-card {
            flex: 0 1 285px;
          }
        }
        @media (prefers-reduced-motion: no-preference) {
          .sf-process-track {
            scroll-behavior: smooth;
          }
        }
        .sf-process-focusable:focus-visible {
          outline: 2px solid #ffbc4b;
          outline-offset: 2px;
        }
        .sf-process-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
      `}</style>

      {/* Concentrated spotlight aura behind the lower preview screen */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "18%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "min(640px, 95vw)",
          height: 300,
          background:
            "radial-gradient(ellipse at center, rgba(225, 29, 72, 0.16) 0%, rgba(255, 188, 75, 0.06) 42%, transparent 72%)",
          filter: "blur(38px)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div
        className="sf-container"
        style={{
          maxWidth: 940,
          width: "100%",
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* ── HEADER ── */}
        <div style={{ textAlign: "center", marginBottom: "clamp(14px, 2vh, 22px)", width: "100%" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "5px 14px",
              borderRadius: 999,
              background: "rgba(225, 29, 72, 0.09)",
              border: "1px solid rgba(225, 29, 72, 0.28)",
              color: "#fb7185",
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.9px",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#e11d48",
                boxShadow: "0 0 8px #e11d48",
              }}
            />
            HOW IT WORKS • 3 SIMPLE STEPS
          </div>

          <h2
            id="sf-how-heading"
            className="sf-section-h2"
            style={{
              fontFamily: "var(--font-display), 'Montserrat', sans-serif",
              fontSize: "clamp(1.45rem, 3.8vw, 2.35rem)",
              fontWeight: 700,
              color: "#FFFFFF",
              margin: "0 0 8px",
              lineHeight: 1.12,
            }}
          >
            From Choice to WhatsApp Invite in{" "}
            <em style={{ color: "#e11d48", fontStyle: "italic" }}>3 Simple Steps</em>
          </h2>

          <p
            style={{
              fontSize: "clamp(0.84rem, 1.4vw, 0.95rem)",
              color: "rgba(255, 255, 255, 0.68)",
              maxWidth: 540,
              margin: "0 auto",
              lineHeight: 1.45,
            }}
          >
            Tap any step below to see how your live digital wedding invite comes together.
          </p>
        </div>

        {/* ── UPPER ZONE: CONNECTED STEP TIMELINE PILLS (STEP 1 OF 3 ABOVE VISUALIZATION) ── */}
        <div
          role="group"
          aria-label="Creation step selector"
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            width: "100%",
            maxWidth: 460,
            marginBottom: 10,
          }}
        >
          {/* Subtle horizontal timeline bar linking steps 1 -> 2 -> 3 */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "50%",
              left: 24,
              right: 24,
              height: 2,
              transform: "translateY(-50%)",
              background: "rgba(255, 255, 255, 0.08)",
              zIndex: 0,
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${(activePhase / (TOTAL_STEPS - 1)) * 100}%`,
                background: "linear-gradient(90deg, #e11d48, #ffbc4b)",
                transition: "width 0.35s ease",
              }}
            />
          </div>

          {MILESTONES.map((step, idx) => {
            const isSelected = activePhase === idx;
            return (
              <button
                key={step.id}
                id={`sf-process-tab-${idx}`}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectStep(idx, true)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className="sf-process-focusable"
                style={{
                  position: "relative",
                  zIndex: 1,
                  minHeight: 44,
                  padding: "0 8px",
                  borderRadius: 999,
                  background: isSelected
                    ? "linear-gradient(135deg, #270b14 0%, #14060a 100%)"
                    : "#0d090c",
                  border: isSelected
                    ? "1.5px solid #e11d48"
                    : "1px solid rgba(255, 255, 255, 0.14)",
                  boxShadow: isSelected
                    ? "0 0 18px rgba(225, 29, 72, 0.28)"
                    : "none",
                  color: isSelected ? "#FFFFFF" : "rgba(255, 255, 255, 0.68)",
                  fontSize: "clamp(0.67rem, 2.7vw, 0.76rem)",
                  fontWeight: isSelected ? 700 : 500,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 5,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  touchAction: "manipulation",
                  transition: "all 0.25s ease",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: isSelected ? 7 : 5,
                    height: isSelected ? 7 : 5,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: isSelected ? "#ffbc4b" : "rgba(255, 255, 255, 0.35)",
                  }}
                />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{step.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* ── UPPER ZONE: STEP CARDS (STEP 1 OF 3 DETAILS ABOVE THE VISUALIZATION) ── */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Creation steps"
          tabIndex={0}
          className="sf-process-track sf-process-focusable"
        >
          {MILESTONES.map((milestone, idx) => {
            const isActive = activePhase === idx;

            return (
              <button
                key={milestone.id}
                type="button"
                aria-current={isActive ? "true" : undefined}
                aria-label={`${idx + 1} of ${TOTAL_STEPS}: ${milestone.title}`}
                onClick={() => handleSelectStep(idx, true)}
                className="sf-process-card sf-process-focusable"
                style={{
                  position: "relative",
                  textAlign: "left",
                  padding: "12px 15px",
                  borderRadius: 15,
                  background: isActive
                    ? "linear-gradient(135deg, rgba(32, 12, 19, 0.96) 0%, rgba(12, 6, 10, 0.98) 100%)"
                    : "rgba(18, 16, 20, 0.55)",
                  border: isActive
                    ? "1.5px solid rgba(225, 29, 72, 0.72)"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  backdropFilter: "blur(16px)",
                  boxShadow: isActive
                    ? "0 12px 28px rgba(0, 0, 0, 0.55), 0 0 24px rgba(225, 29, 72, 0.16)"
                    : "none",
                  cursor: "pointer",
                  transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                  transform: isActive ? "scale(1.01)" : "scale(0.97)",
                  opacity: isActive ? 1 : 0.6,
                }}
              >
                <div
                  style={{
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    letterSpacing: "0.7px",
                    color: isActive ? "#ffbc4b" : "rgba(255, 255, 255, 0.45)",
                    marginBottom: 3,
                  }}
                >
                  {milestone.stepNumber}
                </div>

                <h3
                  style={{
                    fontFamily: "var(--font-display), 'Montserrat', sans-serif",
                    fontSize: "0.92rem",
                    fontWeight: 700,
                    color: isActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.8)",
                    margin: "0 0 3px",
                    lineHeight: 1.2,
                  }}
                >
                  {milestone.title}
                </h3>

                <p
                  style={{
                    fontSize: "0.73rem",
                    color: isActive ? "rgba(255, 255, 255, 0.84)" : "rgba(255, 255, 255, 0.52)",
                    margin: "0 0 6px",
                    lineHeight: 1.35,
                  }}
                >
                  {milestone.subtitle}
                </p>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: "0.65rem",
                    color: isActive ? "#4ade80" : "rgba(255, 255, 255, 0.38)",
                    fontWeight: 600,
                  }}
                >
                  <Check size={10} style={{ flexShrink: 0 }} />
                  <span>{milestone.highlight}</span>
                </div>

                {/* Auto-advance progress bar along bottom edge of active card */}
                {isActive && isAutoPlaying && !videoSrc && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 12,
                      right: 12,
                      height: 2,
                      background: "rgba(225, 29, 72, 0.18)",
                      borderRadius: 2,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${progress}%`,
                        background: "linear-gradient(90deg, #e11d48, #ffbc4b)",
                        transition: "width 0.05s linear",
                      }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* ── VISUAL CONNECTOR BRIDGE: LINKS STEP CARDS ABOVE -> VISUALIZATION BELOW ── */}
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            width: "100%",
            maxWidth: 460,
          }}
        >
          <div
            style={{
              width: 2,
              height: 12,
              background: "linear-gradient(180deg, rgba(225, 29, 72, 0.85) 0%, #ffbc4b 100%)",
            }}
          />
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 999,
              background: "rgba(20, 8, 13, 0.96)",
              border: "1px solid rgba(255, 188, 75, 0.38)",
              boxShadow: "0 0 18px rgba(225, 29, 72, 0.22)",
              fontSize: "0.64rem",
              fontWeight: 700,
              letterSpacing: "0.4px",
              color: "#ffbc4b",
            }}
          >
            <span>{currentMilestone.previewBadge}</span>
            <ChevronDown size={12} style={{ color: "#fb7185" }} />
          </div>
          <div
            style={{
              width: 2,
              height: 10,
              background: "linear-gradient(180deg, #ffbc4b 0%, rgba(225, 29, 72, 0.7) 100%)",
            }}
          />
        </div>

        {/* ── LOWER ZONE: UPGRADED OLED LIVE VISUALIZATION VIEWPORT ── */}
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 460,
            height: 246,
            borderRadius: 20,
            background: "#030306",
            border: "1.5px solid rgba(225, 29, 72, 0.36)",
            boxShadow:
              "0 24px 56px rgba(0, 0, 0, 0.88), 0 0 44px rgba(225, 29, 72, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Subtle glass glare across top edge */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              insetInline: 0,
              top: 0,
              height: 46,
              background: "linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, transparent 100%)",
              pointerEvents: "none",
              zIndex: 2,
            }}
          />

          {/* Interactive Browser / App Header Bar showing real route URL per step */}
          <div
            style={{
              position: "relative",
              zIndex: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "8px 12px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              background: "rgba(12, 10, 14, 0.9)",
              flexShrink: 0,
            }}
          >
            {/* Brand + window indicators */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <Image
                src="/uploads/logo.png"
                alt="ShadiwalaCard"
                width={15}
                height={15}
                style={{ width: "auto", height: "15px", objectFit: "contain" }}
              />
              <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#FFFFFF" }}>
                Step {activePhase + 1}
              </span>
            </div>

            {/* Dynamic Live URL Pill */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                padding: "4px 10px",
                borderRadius: 999,
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                fontSize: "0.62rem",
                color: "rgba(255, 255, 255, 0.78)",
                fontWeight: 500,
              }}
            >
              <Lock size={9} style={{ color: "#4ade80", flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {currentMilestone.previewUrl}
              </span>
            </div>

            {!videoSrc && (
              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                aria-label={isAutoPlaying ? "Pause step preview" : "Play step preview"}
                className="sf-process-focusable"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "transparent",
                  border: "none",
                  color: "rgba(255, 255, 255, 0.75)",
                  cursor: "pointer",
                  padding: "12px",
                  margin: "-10px -8px",
                  minWidth: 44,
                  minHeight: 44,
                  flexShrink: 0,
                  touchAction: "manipulation",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    background: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(255, 255, 255, 0.16)",
                  }}
                >
                  {isAutoPlaying ? <Pause size={10} /> : <Play size={10} />}
                </span>
              </button>
            )}
          </div>

          {/* Interactive Graphics Stage */}
          <div
            style={{
              flex: 1,
              padding: "11px 14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            {videoSrc ? (
              <video
                ref={videoRef}
                src={videoSrc}
                autoPlay
                loop
                muted
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 10 }}
              />
            ) : (
              <>
                {/* ── GRAPHIC 1: THEME SELECTOR + OTP UNLOCK ── */}
                {activePhase === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
                      {/* Theme 1: Active Selected */}
                      <div
                        style={{
                          position: "relative",
                          borderRadius: 12,
                          overflow: "hidden",
                          border: "1.5px solid #e11d48",
                          background: "linear-gradient(180deg, #16090e 0%, #0a0407 100%)",
                          boxShadow: "0 0 18px rgba(225, 29, 72, 0.28)",
                        }}
                      >
                        <div style={{ position: "relative", height: 82 }}>
                          <Image
                            src="/project3-assets/cover.webp"
                            alt="The Grand Palace edition"
                            fill
                            sizes="210px"
                            style={{ objectFit: "cover" }}
                          />
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(to top, rgba(10,4,7,0.85) 0%, transparent 65%)",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              bottom: 5,
                              left: 5,
                              background: "rgba(0, 0, 0, 0.72)",
                              color: "#ffbc4b",
                              fontSize: "0.5rem",
                              fontWeight: 800,
                              padding: "2px 6px",
                              borderRadius: 999,
                              border: "1px solid rgba(255, 188, 75, 0.35)",
                            }}
                          >
                            ★ ROYAL
                          </span>
                          <span
                            style={{
                              position: "absolute",
                              top: 5,
                              right: 5,
                              background: "#e11d48",
                              color: "#FFFFFF",
                              fontSize: "0.52rem",
                              fontWeight: 800,
                              padding: "2px 6px",
                              borderRadius: 999,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <Check size={9} /> Picked
                          </span>
                        </div>
                        <div
                          style={{
                            padding: "6px 8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#FFFFFF" }}>Grand Palace</span>
                          <span style={{ fontSize: "0.68rem", fontWeight: 800, color: "#ffbc4b" }}>₹799</span>
                        </div>
                      </div>

                      {/* Theme 2 */}
                      <div
                        style={{
                          position: "relative",
                          borderRadius: 12,
                          overflow: "hidden",
                          border: "1px solid rgba(255, 255, 255, 0.14)",
                          background: "#090b10",
                          opacity: 0.88,
                        }}
                      >
                        <div style={{ position: "relative", height: 82 }}>
                          <Image
                            src="/crimson-sunset-assets/cover.webp"
                            alt="Crimson Sunset Beach edition"
                            fill
                            sizes="210px"
                            style={{ objectFit: "cover" }}
                          />
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background: "linear-gradient(to top, rgba(9,11,16,0.85) 0%, transparent 65%)",
                            }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              bottom: 5,
                              left: 5,
                              background: "rgba(0, 0, 0, 0.72)",
                              color: "#FFE2B8",
                              fontSize: "0.5rem",
                              fontWeight: 700,
                              padding: "2px 6px",
                              borderRadius: 999,
                            }}
                          >
                            ★ BEACH
                          </span>
                        </div>
                        <div
                          style={{
                            padding: "6px 8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>
                            Crimson Sunset
                          </span>
                          <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>
                            ₹699
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Visual Phone OTP + Checkout Unlocked Bar */}
                    <div
                      style={{
                        background: "rgba(16, 185, 129, 0.08)",
                        border: "1px solid rgba(74, 222, 128, 0.28)",
                        borderRadius: 10,
                        padding: "7px 10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Smartphone size={12} style={{ color: "#4ade80", flexShrink: 0 }} />
                        <span style={{ fontSize: "0.62rem", color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>
                          OTP
                        </span>
                        <div style={{ display: "flex", gap: 3 }}>
                          {["4", "8", "2", "9"].map((digit, i) => (
                            <span
                              key={i}
                              style={{
                                width: 15,
                                height: 17,
                                borderRadius: 4,
                                background: "rgba(255, 255, 255, 0.08)",
                                border: "1px solid rgba(74, 222, 128, 0.45)",
                                fontSize: "0.6rem",
                                fontWeight: 700,
                                color: "#FFFFFF",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {digit}
                            </span>
                          ))}
                        </div>
                      </div>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: "0.62rem",
                          fontWeight: 700,
                          color: "#4ade80",
                          background: "rgba(74, 222, 128, 0.12)",
                          padding: "3px 8px",
                          borderRadius: 999,
                        }}
                      >
                        <ShieldCheck size={11} /> Instant Access
                      </span>
                    </div>
                  </div>
                )}

                {/* ── GRAPHIC 2: CUSTOMIZE STUDIO (FORM + MINI GPS MAP + PHOTO STACK) ── */}
                {activePhase === 1 && (
                  <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: 10, alignItems: "stretch" }}>
                    {/* Left Column: Mini Form + Vector Map Pin Card */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      <div
                        style={{
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.14)",
                          borderRadius: 9,
                          padding: "6px 9px",
                        }}
                      >
                        <div style={{ fontSize: "0.52rem", color: "#fb7185", fontWeight: 700, letterSpacing: "0.5px" }}>
                          COUPLE &amp; CEREMONIES
                        </div>
                        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#FFFFFF", marginTop: 1 }}>
                          Aditya &amp; Ananya
                        </div>
                        <div style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.62)", marginTop: 1 }}>
                          Haldi • Sangeet • Shaadi
                        </div>
                      </div>

                      {/* Stylized Mini Google Maps Radar Grid Card */}
                      <div
                        style={{
                          position: "relative",
                          flex: 1,
                          minHeight: 74,
                          borderRadius: 10,
                          overflow: "hidden",
                          background:
                            "radial-gradient(circle at 75% 42%, rgba(225, 29, 72, 0.28) 0%, rgba(16, 22, 34, 0.95) 68%)",
                          border: "1px solid rgba(225, 29, 72, 0.42)",
                          padding: "7px 9px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                        }}
                      >
                        {/* Subtle SVG map street lines */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 200 80"
                          style={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            opacity: 0.28,
                            pointerEvents: "none",
                          }}
                        >
                          <path d="M0 24 Q70 18 140 52 T200 38" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
                          <path d="M25 80 Q90 35 160 10" stroke="#e11d48" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                          <path d="M0 60 L200 62" stroke="#64748b" strokeWidth="1" fill="none" />
                        </svg>

                        <div
                          style={{
                            position: "relative",
                            zIndex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.54rem",
                              fontWeight: 700,
                              color: "#4ade80",
                              background: "rgba(0, 0, 0, 0.65)",
                              padding: "2px 6px",
                              borderRadius: 999,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 3,
                            }}
                          >
                            <Navigation size={8} /> 1-Tap GPS Pin
                          </span>
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: "50%",
                              background: "rgba(225, 29, 72, 0.25)",
                              border: "1.5px solid #e11d48",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 0 12px rgba(225, 29, 72, 0.7)",
                            }}
                          >
                            <MapPin size={11} style={{ color: "#FFFFFF" }} />
                          </span>
                        </div>

                        <div style={{ position: "relative", zIndex: 1 }}>
                          <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#FFFFFF" }}>
                            Grand Hyatt Resort
                          </div>
                          <div style={{ fontSize: "0.55rem", color: "rgba(255,255,255,0.68)" }}>
                            Bambolim, Goa
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Layered Photo Stack + Language Toggle */}
                    <div
                      style={{
                        background: "rgba(255, 255, 255, 0.03)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        borderRadius: 11,
                        padding: 8,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 6,
                      }}
                    >
                      <div style={{ position: "relative", height: 92 }}>
                        {/* Back photo tilted left */}
                        <div
                          style={{
                            position: "absolute",
                            top: 8,
                            left: 4,
                            width: "56%",
                            height: 68,
                            borderRadius: 8,
                            overflow: "hidden",
                            border: "1px solid rgba(255,255,255,0.2)",
                            transform: "rotate(-6deg)",
                            opacity: 0.75,
                          }}
                        >
                          <Image src="/uploads/prewedding_palace.webp" alt="Gallery photo 1" fill sizes="100px" style={{ objectFit: "cover" }} />
                        </div>
                        {/* Back photo tilted right */}
                        <div
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 4,
                            width: "56%",
                            height: 68,
                            borderRadius: 8,
                            overflow: "hidden",
                            border: "1px solid rgba(255,255,255,0.2)",
                            transform: "rotate(6deg)",
                            opacity: 0.78,
                          }}
                        >
                          <Image src="/uploads/prewedding_candid.webp" alt="Gallery photo 2" fill sizes="100px" style={{ objectFit: "cover" }} />
                        </div>
                        {/* Front Hero Photo */}
                        <div
                          style={{
                            position: "relative",
                            margin: "0 auto",
                            width: "70%",
                            height: 82,
                            borderRadius: 9,
                            overflow: "hidden",
                            border: "1.5px solid #ffbc4b",
                            boxShadow: "0 8px 18px rgba(0, 0, 0, 0.8)",
                            zIndex: 2,
                          }}
                        >
                          <Image src="/uploads/prewedding_sunset.webp" alt="Hero photo" fill sizes="140px" style={{ objectFit: "cover" }} />
                          <span
                            style={{
                              position: "absolute",
                              bottom: 3,
                              left: "50%",
                              transform: "translateX(-50%)",
                              background: "rgba(0,0,0,0.78)",
                              color: "#ffbc4b",
                              fontSize: "0.5rem",
                              fontWeight: 800,
                              padding: "1px 6px",
                              borderRadius: 999,
                              whiteSpace: "nowrap",
                            }}
                          >
                            ★ 3D Gallery
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 4,
                          fontSize: "0.56rem",
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ color: "#4ade80", display: "inline-flex", alignItems: "center", gap: 3 }}>
                          <Sparkles size={9} /> HD Auto
                        </span>
                        <span
                          style={{
                            padding: "2px 6px",
                            borderRadius: 999,
                            background: "rgba(255, 255, 255, 0.08)",
                            color: "#FFFFFF",
                          }}
                        >
                          EN / हिंदी
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ── GRAPHIC 3: WHATSAPP RICH PREVIEW MESSAGE + PRIVATE EDIT LINK ── */}
                {activePhase === 2 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {/* WhatsApp Chat Bubble with Rich Card Preview */}
                    <div
                      style={{
                        background: "linear-gradient(135deg, #0b3b34 0%, #072924 100%)",
                        border: "1px solid rgba(37, 211, 102, 0.35)",
                        borderRadius: "12px 12px 4px 12px",
                        padding: 8,
                        boxShadow: "0 10px 24px rgba(0, 0, 0, 0.5)",
                      }}
                    >
                      <div style={{ display: "flex", gap: 9, alignItems: "center", marginBottom: 6 }}>
                        <div
                          style={{
                            position: "relative",
                            width: 72,
                            height: 54,
                            borderRadius: 8,
                            overflow: "hidden",
                            flexShrink: 0,
                            border: "1px solid rgba(255, 188, 75, 0.45)",
                          }}
                        >
                          <Image
                            src="/uploads/prewedding_sunset.webp"
                            alt="WhatsApp card thumbnail"
                            fill
                            sizes="90px"
                            style={{ objectFit: "cover" }}
                          />
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: "0.54rem", color: "#4ade80", fontWeight: 700, letterSpacing: "0.4px" }}>
                            WHATSAPP INVITE PREVIEW
                          </div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#FFFFFF", marginTop: 1 }}>
                            Aditya &amp; Ananya 💍
                          </div>
                          <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.74)", marginTop: 1 }}>
                            Tap to open 3D palace reveal &amp; venue GPS
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          background: "rgba(0, 0, 0, 0.35)",
                          borderRadius: 7,
                          padding: "5px 8px",
                          gap: 6,
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 5, minWidth: 0 }}>
                          <Share2 size={11} style={{ color: "#25d366", flexShrink: 0 }} />
                          <span
                            style={{
                              fontSize: "0.64rem",
                              color: "#FFFFFF",
                              fontWeight: 600,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            aditya-weds-ananya.shadiwalacard.com
                          </span>
                        </div>
                        <span style={{ fontSize: "0.58rem", fontWeight: 800, color: "#38bdf8", flexShrink: 0 }}>
                          ✓✓ Sent
                        </span>
                      </div>
                    </div>

                    {/* Private Edit Key Card */}
                    <div
                      style={{
                        background: "rgba(255, 188, 75, 0.08)",
                        border: "1px solid rgba(255, 188, 75, 0.3)",
                        borderRadius: 9,
                        padding: "6px 10px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
                        <Lock size={11} style={{ color: "#ffbc4b", flexShrink: 0 }} />
                        <span
                          style={{
                            fontSize: "0.62rem",
                            color: "#FFE2B8",
                            fontWeight: 600,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          Private edit link — update anytime
                        </span>
                      </div>
                      <span style={{ fontSize: "0.58rem", fontWeight: 800, color: "#ffbc4b", flexShrink: 0 }}>
                        FREE
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Visually-hidden polite status announcer for user-initiated step changes */}
        <p className="sf-process-sr-only" role="status" aria-live="polite">
          {liveStatus}
        </p>

        {/* Bottom CTA Button */}
        <div
          id="sf-how-cta"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            width: "100%",
            marginTop: "clamp(16px, 2.5vh, 24px)",
          }}
        >
          <button
            type="button"
            onClick={scrollToCollection}
            className="sf-process-focusable"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "13px 28px",
              borderRadius: 999,
              background: "#FFFFFF",
              color: "#050505",
              fontSize: "clamp(0.88rem, 1.8vw, 0.98rem)",
              fontWeight: 800,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 8px 26px rgba(255, 255, 255, 0.2), 0 0 34px rgba(225, 29, 72, 0.22)",
              transition: "transform 0.25s ease, box-shadow 0.25s ease",
              minHeight: 46,
              touchAction: "manipulation",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "scale(1.02)";
              e.currentTarget.style.boxShadow =
                "0 12px 32px rgba(255, 255, 255, 0.28), 0 0 42px rgba(225, 29, 72, 0.34)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "scale(1)";
              e.currentTarget.style.boxShadow =
                "0 8px 26px rgba(255, 255, 255, 0.2), 0 0 34px rgba(225, 29, 72, 0.22)";
            }}
          >
            <span>Pick Your Design &amp; Start</span>
            <ArrowRight size={16} />
          </button>

          <div style={{ fontSize: "0.74rem", color: "rgba(255, 255, 255, 0.55)", textAlign: "center" }}>
            🔒 100% Money-Back Guarantee • Free unlimited edits • Starting ₹699
          </div>
        </div>
      </div>
    </section>
  );
}
