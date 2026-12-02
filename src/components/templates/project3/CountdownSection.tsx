"use client";

import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { WeddingRecord } from "@/types/wedding";
import { timeTo24h } from "@/lib/utils";
import { GRAND_PALACE_THEME, Project3Theme } from "@/components/templates/project3/theme";

function AnimatedCounterBox({ value, label, progress }: { value: string; label: string; progress: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress * circumference);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center w-[90px] h-[90px] sm:w-[120px] sm:h-[120px] md:w-[150px] md:h-[150px] bg-white/[0.02] md:backdrop-blur-md rounded-full border border-[#C8912A]/10 shadow-[0_0_30px_rgba(200,145,42,0.05)] group transition-transform hover:scale-105 duration-500">
        
        {/* SVG Progress Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-[0_0_8px_rgba(200,145,42,0.4)]" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255, 217, 138, 0.08)" strokeWidth="2" />
          <motion.circle 
            cx="60" 
            cy="60" 
            r={radius} 
            fill="none" 
            stroke="url(#goldGradient)" 
            strokeWidth="3.5" 
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "linear" }}
          />
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE8AC" />
              <stop offset="50%" stopColor="#C8912A" />
              <stop offset="100%" stopColor="#FFD98A" />
            </linearGradient>
          </defs>
        </svg>

        {/* Slot Machine Ticker */}
        <div className="relative overflow-hidden h-[48px] md:h-[72px] w-[80%] flex justify-center items-center z-10">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={value}
              initial={{ y: "-100%", opacity: 0, filter: "blur(4px)" }}
              animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
              exit={{ y: "100%", opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="absolute text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-[#FFD98A] drop-shadow-[0_0_15px_rgba(200,145,42,0.6)]"
            >
              {value}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="font-montserrat text-[10px] md:text-sm tracking-[4px] uppercase text-[#FFF8DC]/70 mt-6 font-medium">
        {label}
      </div>
    </div>
  );
}

function FloralParallaxBackground({ theme = GRAND_PALACE_THEME }: { theme?: Project3Theme }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Gentle parallax speeds to keep background elements comfortably within section bounds
  const ySlow = useTransform(smoothProgress, [0, 1], [-50, 50]);
  const yFast = useTransform(smoothProgress, [0, 1], [80, -80]);
  const yMedium = useTransform(smoothProgress, [0, 1], [-60, 60]);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 pointer-events-none opacity-40 z-0 overflow-hidden"
      style={{
        maskImage: 'linear-gradient(to bottom, transparent 0%, black 140px, black calc(100% - 140px), transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 140px, black calc(100% - 140px), transparent 100%)'
      }}
    >
      <motion.img 
        style={{ y: ySlow }} 
        src={theme.assets.primaryFlower} 
        alt="" 
        className="absolute top-[4%] -left-[8%] w-[380px] md:w-[540px] -rotate-12 blur-[4px] opacity-70 mix-blend-screen" 
      />
      <motion.img 
        style={{ y: yFast }} 
        src={theme.assets.secondaryFlower} 
        alt="" 
        className="absolute top-[55%] -right-[5%] w-[240px] md:w-[320px] rotate-45 blur-[2px] opacity-80 mix-blend-screen" 
      />
      <motion.img 
        style={{ y: yMedium }} 
        src={theme.assets.accentPetals} 
        alt="" 
        className={`absolute top-[25%] right-[10%] w-[120px] md:w-[160px] rotate-[120deg] opacity-60${theme.assets.blendScreen ? " mix-blend-screen" : ""}`} 
      />
      <motion.img 
        style={{ y: ySlow }} 
        src={theme.assets.accentPetals} 
        alt="" 
        className={`absolute top-[65%] left-[12%] w-[140px] md:w-[200px] -rotate-45 blur-[1px] opacity-70${theme.assets.blendScreen ? " mix-blend-screen" : ""}`} 
      />
    </div>
  );
}

export function CountdownSection({
  wedding,
  theme = GRAND_PALACE_THEME,
}: {
  wedding?: WeddingRecord;
  theme?: Project3Theme;
}) {
  const [timeLeft, setTimeLeft] = useState({
    days: { str: "00", progress: 1 },
    hours: { str: "00", progress: 1 },
    mins: { str: "00", progress: 1 },
    secs: { str: "00", progress: 1 },
  });

  useEffect(() => {
    const mainEvent = wedding?.events?.find(e => e.isMainEvent) || wedding?.events?.[0];
    const targetTime = timeTo24h(mainEvent?.time || "00:00");
    const targetDateString = mainEvent?.date ? `${mainEvent.date}T${targetTime}+05:30` : "2026-10-15T00:00:00+05:30";
    
    const updateCountdown = () => {
      const targetDate = new Date(targetDateString).getTime();
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({
          days: { str: d.toString().padStart(2, "0"), progress: Math.min(d / 365, 1) },
          hours: { str: h.toString().padStart(2, "0"), progress: h / 24 },
          mins: { str: m.toString().padStart(2, "0"), progress: m / 60 },
          secs: { str: s.toString().padStart(2, "0"), progress: s / 60 },
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      className="relative w-full overflow-hidden pt-32 pb-40 flex flex-col items-center justify-center z-20"
      style={{ backgroundColor: theme.sectionBgColor }}
    >
      <FloralParallaxBackground theme={theme} />
      {/* Decorative separator matching the theme */}
      <div className="absolute top-0 w-full flex justify-center mt-8">
        <svg width="200" height="20" viewBox="0 0 200 20" fill="none" className="opacity-40">
          <path d="M0 10 L80 10 M120 10 L200 10 M100 0 L105 10 L100 20 L95 10 Z" stroke="#C8912A" strokeWidth="1" fill="#FFD98A"/>
        </svg>
      </div>

      <div className="text-center px-6 text-[#f7ede2] mb-16 mt-8">
        <div className="font-montserrat text-sm md:text-base tracking-[5px] text-[#C8912A] uppercase mb-3 drop-shadow-sm">
          The Wait
        </div>
        <h2 className="font-cinzel font-bold text-3xl md:text-5xl text-white tracking-[1px] mb-4 drop-shadow-md">
          Counting Down
        </h2>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 1 }}
        className="grid grid-cols-2 place-items-center gap-x-6 gap-y-10 sm:gap-x-12 md:flex md:flex-wrap md:justify-center md:gap-8 lg:gap-14 font-cinzel text-center"
      >
        <AnimatedCounterBox value={timeLeft.days.str} label="Days" progress={timeLeft.days.progress} />
        <AnimatedCounterBox value={timeLeft.hours.str} label="Hours" progress={timeLeft.hours.progress} />
        <AnimatedCounterBox value={timeLeft.mins.str} label="Mins" progress={timeLeft.mins.progress} />
        <AnimatedCounterBox value={timeLeft.secs.str} label="Secs" progress={timeLeft.secs.progress} />
      </motion.div>
    </section>
  );
}

