import { WeddingRecord } from "@/types/wedding";
import { clsx } from "clsx";
import { t } from "@/lib/i18n";
import { GRAND_PALACE_THEME, Project3Theme } from "@/components/templates/project3/theme";

export function FooterSection({
  wedding,
  theme = GRAND_PALACE_THEME,
}: {
  wedding?: WeddingRecord;
  theme?: Project3Theme;
}) {
  const isBrideFirst = wedding?.name_order === "bride_first";
  const firstName = isBrideFirst ? wedding?.bride_name : wedding?.groom_name;
  const secondName = isBrideFirst ? wedding?.groom_name : wedding?.bride_name;
  const isBeachTheme = theme.id !== "grand-palace";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Build normalized RSVP entries so Host 1 and Host 2 share one rendering path
  const rsvpEntries = [
    {
      show: wedding ? Boolean(wedding.rsvp1_name || wedding.rsvp1_phone) : true,
      name: wedding?.rsvp1_name || (!wedding ? "Mr. & Mrs. Sharma" : "Family"),
      phone: wedding?.rsvp1_phone || (!wedding ? "+91 98765 43210" : ""),
    },
    {
      show: wedding ? Boolean(wedding.rsvp2_name || wedding.rsvp2_phone) : true,
      name: wedding?.rsvp2_name || (!wedding ? "The Verma Family" : ""),
      phone: wedding?.rsvp2_phone || (!wedding ? "+91 87654 32109" : ""),
    },
  ].filter((entry) => entry.show);

  const scrimRgb = theme.id === "crimson-sunset-beach" ? "9, 25, 34" : "26, 13, 28";

  return (
    <div className="relative w-full flex flex-col justify-end overflow-hidden mt-8 md:mt-16 bg-transparent">
      
      {/* Content Overlay: Normal flow on mobile above image, Pinned smoothly to lower sand on desktop */}
      <div
        className={clsx(
          "relative z-10 flex flex-col items-center text-center px-4 pt-12 pb-10 w-full md:absolute md:inset-0 md:justify-end md:pt-0 pointer-events-none",
          isBeachTheme ? "md:pb-20 lg:pb-24 xl:pb-24" : "md:pb-24 lg:pb-32 xl:pb-40"
        )}
      >
        
        {/* Pointer events re-enabled for interactive elements inside the overlay */}
        <div className="pointer-events-auto flex flex-col items-center w-full max-w-4xl mx-auto">
          <div
            className="font-playfair italic text-base md:text-xl mb-1.5 drop-shadow-md"
            style={{ color: isBeachTheme ? theme.accentLight : "#FFEBB4" }}
          >
            {t("awaitingPresence", wedding?.language)}
          </div>
          <div className="font-lora text-white/75 tracking-widest text-[11px] md:text-xs uppercase mb-3 md:mb-4">
            {t("withBlessings", wedding?.language)}
          </div>

          {/* Decorative Separator */}
          <div className="flex items-center gap-4 mb-3 md:mb-4">
            <span
              className="w-12 md:w-16 h-[1px]"
              style={{
                background: isBeachTheme
                  ? `linear-gradient(to right, transparent, ${theme.accentLight}70)`
                  : "linear-gradient(to right, transparent, rgba(255, 217, 138, 0.4))",
              }}
            ></span>
            <div
              className="w-2 h-2 rotate-45 border"
              style={{
                borderColor: isBeachTheme ? `${theme.accentLight}99` : "rgba(255, 217, 138, 0.6)",
              }}
            ></div>
            <span
              className="w-12 md:w-16 h-[1px]"
              style={{
                background: isBeachTheme
                  ? `linear-gradient(to right, ${theme.accentLight}70, transparent)`
                  : "linear-gradient(to right, rgba(255, 217, 138, 0.4), transparent)",
              }}
            ></span>
          </div>

          {/* Couple Names */}
          <div className={clsx("flex items-center justify-center gap-3 md:gap-6", isBeachTheme ? "mb-4 md:mb-5" : "mb-5 md:mb-7")}>
            <h2 className="font-playfair text-2xl md:text-4xl lg:text-5xl text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
              {firstName || (isBrideFirst ? "Bride" : "Groom")}
            </h2>
            <span
              className="font-playfair italic text-xl md:text-3xl"
              style={{ color: isBeachTheme ? theme.accentPrimary : "#FFD98A" }}
            >
              &amp;
            </span>
            <h2 className="font-playfair text-2xl md:text-4xl lg:text-5xl text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
              {secondName || (isBrideFirst ? "Groom" : "Bride")}
            </h2>
          </div>

          {/* RSVP Details */}
          {rsvpEntries.length > 0 && (
            isBeachTheme ? (
              <div className="w-full flex justify-center pb-2 md:pb-3">
                <div
                  className="w-[min(700px,92vw)] rounded-2xl px-4 py-4 sm:px-7 sm:py-5 backdrop-blur-xl shadow-[0_16px_44px_rgba(0,0,0,0.55)]"
                  style={{
                    background: `linear-gradient(145deg, rgba(${scrimRgb}, 0.80) 0%, rgba(${scrimRgb}, 0.68) 100%)`,
                    border: `1px solid ${theme.accentLight}36`,
                  }}
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-center gap-3 mb-3.5">
                    <span
                      className="h-[1px] w-8 sm:w-12"
                      style={{ background: `linear-gradient(to right, transparent, ${theme.accentPrimary}88)` }}
                    />
                    <h3
                      className="font-montserrat font-semibold text-[11px] sm:text-xs tracking-[0.28em] uppercase"
                      style={{ color: theme.accentLight }}
                    >
                      ✦ {t("rsvp", wedding?.language)} ✦
                    </h3>
                    <span
                      className="h-[1px] w-8 sm:w-12"
                      style={{ background: `linear-gradient(to left, transparent, ${theme.accentPrimary}88)` }}
                    />
                  </div>

                  {/* Host Contact Grid */}
                  <div
                    className={clsx(
                      "grid gap-4 sm:gap-0 items-center",
                      rsvpEntries.length > 1
                        ? "grid-cols-1 sm:grid-cols-2 sm:divide-x sm:divide-white/15"
                        : "grid-cols-1"
                    )}
                  >
                    {rsvpEntries.map((entry, idx) => {
                      const cleanTel = entry.phone.replace(/\s+/g, "");
                      return (
                        <div
                          key={`${entry.name}-${idx}`}
                          className="flex flex-col items-center text-center sm:px-5"
                        >
                          <p
                            className={clsx(
                              "font-cinzel text-base md:text-lg tracking-wide drop-shadow-sm",
                              entry.phone ? "mb-2" : ""
                            )}
                            style={{ color: theme.accentWarm }}
                          >
                            {entry.name}
                          </p>

                          {entry.phone && (
                            <a
                              href={`tel:${cleanTel}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-lora transition-all duration-200 hover:scale-[1.03] active:scale-95 no-underline"
                              style={{
                                color: theme.accentLight,
                                backgroundColor: "rgba(255, 255, 255, 0.06)",
                                border: `1px solid ${theme.accentPrimary}55`,
                              }}
                            >
                              <svg className="w-3.5 h-3.5 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                              </svg>
                              <span>{entry.phone}</span>
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full flex justify-center pb-4 md:pb-6">
                <div className="flex flex-col items-center border-t border-gold-primary/30 pt-4 md:pt-5 w-[min(800px,90vw)]">
                  <h3 className="font-montserrat font-bold text-[11px] md:text-xs tracking-[4px] text-[#FFD98A] uppercase mb-3 md:mb-4">
                    {t("rsvp", wedding?.language)}
                  </h3>
                
                  <div className="flex flex-col md:flex-row gap-5 md:gap-16 items-center justify-center w-full">
                    {rsvpEntries.map((entry, idx) => (
                      <div key={`${entry.name}-${idx}`} className="text-center">
                        <p className={clsx("font-cinzel text-lg md:text-xl text-white drop-shadow-md", entry.phone ? "mb-1" : "")}>
                          {entry.name}
                        </p>
                        {entry.phone && (
                          <a 
                            href={`tel:${entry.phone.replace(/\s+/g, '')}`}
                            className="font-lora text-[#FFD98A] hover:text-white text-xs md:text-sm transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer no-underline group"
                          >
                            <svg className="w-3.5 h-3.5 text-[#FFD98A]/80 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            <span>{entry.phone}</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          )}

          {/* Back to Top Button */}
          <button 
            onClick={scrollToTop}
            className={clsx(
              "mt-4 md:mt-5 w-11 h-11 md:w-12 md:h-12 rounded-full border flex items-center justify-center backdrop-blur-sm transition-all duration-300 hover:scale-110 group shadow-lg",
              isBeachTheme
                ? "hover:bg-white/10"
                : "mt-5 md:mt-8 border-[#C8912A]/40 bg-black/40 text-[#FFD98A] hover:bg-[#C8912A]/40 hover:shadow-[0_0_15px_rgba(200,145,42,0.4)]"
            )}
            style={
              isBeachTheme
                ? {
                    backgroundColor: `rgba(${scrimRgb}, 0.78)`,
                    borderColor: `${theme.accentPrimary}66`,
                    color: theme.accentLight,
                  }
                : undefined
            }
            aria-label="Back to Top"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:-translate-y-1">
              <path d="m18 15-6-6-6 6"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom ocean-night gradient scrim over lower sand on beach themes for crisp readability */}
      {isBeachTheme && (
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-x-0 bottom-0 h-[55%] z-[5] pointer-events-none"
          style={{
            background: `linear-gradient(to top, rgba(${scrimRgb}, 0.90) 0%, rgba(${scrimRgb}, 0.56) 52%, transparent 100%)`,
          }}
        />
      )}

      {/* Background Architecture Image: Preserves natural aspect ratio so top domes/canopy are NEVER cropped */}
      <img 
        src={theme.footerImage}
        alt={theme.footerImageAlt}
        decoding="async"
        fetchPriority="low"
        className="relative z-0 w-full h-auto object-contain object-bottom pointer-events-none select-none drop-shadow-2xl mb-2 md:mb-4"
        style={{
          ...(theme.footerBlendMode ? { mixBlendMode: theme.footerBlendMode as any } : {}),
          ...(theme.id !== "grand-palace" ? {
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 10%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 10%)",
          } : {})
        }}
      />
    </div>
  );
}

