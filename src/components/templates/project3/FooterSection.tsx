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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative w-full flex flex-col justify-end overflow-hidden mt-8 md:mt-16 bg-transparent">
      
      {/* Content Overlay: Normal flow on mobile above image, Absolute & pinned to lower courtyard on desktop */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 pt-12 pb-10 w-full md:absolute md:inset-0 md:justify-end md:pt-0 md:pb-24 lg:pb-32 xl:pb-40 pointer-events-none">
        
        {/* Pointer events re-enabled for interactive elements inside the overlay */}
        <div className="pointer-events-auto flex flex-col items-center w-full max-w-4xl mx-auto">
          <div className="font-playfair italic text-[#FFEBB4] text-base md:text-xl mb-1.5 drop-shadow-md">
            {t("awaitingPresence", wedding?.language)}
          </div>
          <div className="font-lora text-white/70 tracking-widest text-[11px] md:text-xs uppercase mb-3 md:mb-5">
            {t("withBlessings", wedding?.language)}
          </div>

          {/* Decorative Separator */}
          <div className="flex items-center gap-4 mb-3 md:mb-5">
            <span className="w-12 md:w-16 h-[1px] bg-gradient-to-r from-transparent to-[#FFD98A]/40"></span>
            <div className="w-2 h-2 rotate-45 border border-[#FFD98A]/60"></div>
            <span className="w-12 md:w-16 h-[1px] bg-gradient-to-r from-[#FFD98A]/40 to-transparent"></span>
          </div>

          {/* Couple Names */}
          <div className="flex items-center justify-center gap-3 md:gap-6 mb-5 md:mb-7">
            <h2 className="font-playfair text-2xl md:text-4xl lg:text-5xl text-white drop-shadow-lg">{firstName || (isBrideFirst ? "Bride" : "Groom")}</h2>
            <span className="font-playfair italic text-xl md:text-3xl text-[#FFD98A]">&amp;</span>
            <h2 className="font-playfair text-2xl md:text-4xl lg:text-5xl text-white drop-shadow-lg">{secondName || (isBrideFirst ? "Groom" : "Bride")}</h2>
          </div>

          {/* RSVP Details */}
          {(!wedding || wedding.rsvp1_name || wedding.rsvp1_phone || wedding.rsvp2_name || wedding.rsvp2_phone) && (
            <div className="w-full flex justify-center pb-4 md:pb-6">
              <div className="flex flex-col items-center border-t border-gold-primary/30 pt-4 md:pt-5 w-[min(800px,90vw)]">
                <h3 className="font-montserrat font-bold text-[11px] md:text-xs tracking-[4px] text-[#FFD98A] uppercase mb-3 md:mb-4">
                  {t("rsvp", wedding?.language)}
                </h3>
              
                <div className="flex flex-col md:flex-row gap-5 md:gap-16 items-center justify-center w-full">
                  {(wedding ? (wedding.rsvp1_name || wedding.rsvp1_phone) : true) && (
                    <div className="text-center">
                      <p className={clsx("font-cinzel text-lg md:text-xl text-white drop-shadow-md", (wedding?.rsvp1_phone || (!wedding)) ? "mb-1" : "")}>
                        {wedding?.rsvp1_name || (!wedding ? "Mr. & Mrs. Sharma" : "Family")}
                      </p>
                      {(wedding?.rsvp1_phone || (!wedding)) && (
                        <a 
                          href={wedding?.rsvp1_phone ? `tel:${wedding.rsvp1_phone.replace(/\s+/g, '')}` : "tel:+919876543210"}
                          className="font-lora text-[#FFD98A] hover:text-white text-xs md:text-sm transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer no-underline group"
                        >
                          <svg className="w-3.5 h-3.5 text-[#FFD98A]/80 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span>{wedding?.rsvp1_phone || (!wedding ? "+91 98765 43210" : "")}</span>
                        </a>
                      )}
                    </div>
                  )}
                  
                  {(wedding ? (wedding.rsvp2_name || wedding.rsvp2_phone) : true) && (
                    <div className="text-center">
                      <p className={clsx("font-cinzel text-lg md:text-xl text-white drop-shadow-md", (wedding?.rsvp2_phone || (!wedding)) ? "mb-1" : "")}>
                        {wedding?.rsvp2_name || (!wedding ? "The Verma Family" : "")}
                      </p>
                      {(wedding?.rsvp2_phone || (!wedding)) && (
                        <a 
                          href={wedding?.rsvp2_phone ? `tel:${wedding.rsvp2_phone.replace(/\s+/g, '')}` : "tel:+918765432109"}
                          className="font-lora text-[#FFD98A] hover:text-white text-xs md:text-sm transition-colors duration-300 inline-flex items-center gap-1.5 cursor-pointer no-underline group"
                        >
                          <svg className="w-3.5 h-3.5 text-[#FFD98A]/80 group-hover:text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span>{wedding?.rsvp2_phone || (!wedding ? "+91 87654 32109" : "")}</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Back to Top Button */}
          <button 
            onClick={scrollToTop}
            className="mt-5 md:mt-8 w-11 h-11 md:w-12 md:h-12 rounded-full border border-[#C8912A]/40 flex items-center justify-center bg-black/40 backdrop-blur-sm text-[#FFD98A] transition-all duration-300 hover:bg-[#C8912A]/40 hover:scale-110 hover:shadow-[0_0_15px_rgba(200,145,42,0.4)] group shadow-lg"
            aria-label="Back to Top"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:-translate-y-1">
              <path d="m18 15-6-6-6 6"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Background Architecture Image: Preserves natural aspect ratio so top domes/canopy are NEVER cropped */}
      <img 
        src={theme.footerImage}
        alt={theme.footerImageAlt}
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

