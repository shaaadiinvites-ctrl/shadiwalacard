"use client";

import { motion, Variants } from "framer-motion";
import { WeddingRecord } from "@/types/wedding";
import { t } from "@/lib/i18n";
import { GRAND_PALACE_THEME, Project3Theme } from "@/components/templates/project3/theme";

export function InvitationSection({
  wedding,
  theme = GRAND_PALACE_THEME,
}: {
  wedding?: WeddingRecord;
  theme?: Project3Theme;
}) {
  const blendClass = theme.assets.blendScreen ? " mix-blend-screen" : "";
  const rawHashtag = wedding?.hashtag?.trim();
  const hasHashtag = Boolean(rawHashtag && rawHashtag.length > 0);
  const formattedHashtag = rawHashtag
    ? (rawHashtag.startsWith("#") ? rawHashtag : `#${rawHashtag}`)
    : "";

  const revealVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" }
    }
  };

  return (
    <section
      id="invitation"
      className={`relative overflow-hidden bg-transparent pb-[200px] mt-[20vh] ${
        theme.id === "crimson-sunset-beach"
          ? "lg:mt-[480px]"
          : "lg:mt-[calc(143vw-100vh-100px)]"
      } z-10`}
    >
      <div className={`absolute inset-0 bg-gradient-to-b from-transparent ${theme.invitationTintClass} to-transparent pointer-events-none`}></div>

      {/* Floating Petals (can be animated later) */}
      <img loading="lazy" alt="" src={theme.assets.primaryFlower} className={`absolute left-[3%] top-[10%] w-[clamp(60px,14vw,140px)] opacity-75 blur-[1px] pointer-events-none -rotate-12${blendClass}`} />
      <img loading="lazy" alt="" src={theme.assets.secondaryFlower} className={`absolute right-[4%] top-[18%] w-[clamp(45px,11vw,110px)] opacity-60 blur-[2px] pointer-events-none rotate-[30deg]${blendClass}`} />
      <img loading="lazy" alt="" src={theme.assets.accentPetals} className={`absolute left-[8%] bottom-[30%] w-[clamp(70px,18vw,180px)] opacity-85 drop-shadow-md pointer-events-none z-[2] -rotate-45${blendClass}`} />
      <img loading="lazy" alt="" src={theme.assets.primaryFlower} className={`absolute right-[5%] bottom-[15%] w-[clamp(50px,12vw,120px)] opacity-65 blur-[1px] pointer-events-none rotate-60${blendClass}`} />

      <div className={`relative max-w-[560px] mx-auto ${theme.id === "crimson-sunset-beach" ? "mt-[clamp(360px,48vh,520px)] lg:mt-[60px]" : "mt-[clamp(160px,25vh,220px)]"} px-4 md:px-7 pb-[clamp(40px,8vh,80px)] flex flex-col items-center text-center text-white`}>

        <motion.img 
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={revealVariants}
          src="/project3-assets/ganesh-opt.png" alt="Lord Ganesha" 
          className="w-[clamp(100px,18vw,238px)] opacity-90 mb-8 drop-shadow-lg" 
        />

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={revealVariants} className="font-yatra text-[clamp(30px,8vw,52px)] leading-[1.2] text-[#FBF6F5] drop-shadow-md mb-10">
          || श्री गणेशाय नमः ||
        </motion.div>

        <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={revealVariants} className="font-lora text-[clamp(16px,4vw,20px)] text-white/90 tracking-[1.5px] leading-relaxed max-w-[80%] mx-auto">
          <span dangerouslySetInnerHTML={{ __html: t("heavenlyBlessings", wedding?.language).replace('\n', '<br/>') }} />
        </motion.p>

        {/* Ornate Flourish Divider */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={revealVariants} className="flex items-center justify-center gap-[clamp(10px,3vw,24px)] my-12 w-full">
          <span className="flex-1 h-[1px] max-w-[120px]" style={{ background: `linear-gradient(to right, transparent, ${theme.accentPrimary}80)` }}></span>
          <img loading="lazy" src={theme.assets.secondaryFlower} alt="" className={`w-[clamp(30px,6vw,45px)] opacity-85 drop-shadow-md -rotate-15${blendClass}`} />
          <img loading="lazy" src={theme.assets.primaryFlower} alt="" className={`w-[clamp(50px,9vw,75px)] opacity-95 drop-shadow-[0_0_12px_rgba(255,248,220,0.4)]${blendClass}`} />
          <img loading="lazy" src={theme.assets.secondaryFlower} alt="" className={`w-[clamp(30px,6vw,45px)] opacity-85 drop-shadow-md rotate-15 -scale-x-100${blendClass}`} />
          <span className="flex-1 h-[1px] max-w-[120px]" style={{ background: `linear-gradient(to left, transparent, ${theme.accentPrimary}80)` }}></span>
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={revealVariants} className="font-montserrat text-[clamp(18px,5vw,28px)] tracking-[5px] text-[#FFF8DC]/85 uppercase mb-4 md:mb-6">
          {t("youAreInvited", wedding?.language)}
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={revealVariants} className="relative w-full max-w-[600px] mt-5 py-10">
          
          {wedding?.name_order === "bride_first" ? (
            <>
              <div className="relative z-10 w-full flex flex-col items-center text-center">
                <h2 className="font-playfair font-normal text-[clamp(28px,7.5vw,64px)] leading-[1.15] text-white tracking-[1px] md:tracking-[1.5px] drop-shadow-lg m-0">{wedding?.bride_name || "Bride"}</h2>
                {(wedding?.bride_father_name || wedding?.bride_mother_name) && (
                  <p className="font-lora text-[clamp(12px,3.2vw,16px)] leading-[1.5] text-white/65 mt-2.5 md:mt-3 tracking-[2px] md:tracking-[2.5px] uppercase">
                    {t("daughterOf", wedding?.language)} {wedding.bride_mother_name ? `${t("mrs", wedding?.language)} ${wedding.bride_mother_name}` : ""}
                    {wedding.bride_mother_name && wedding.bride_father_name ? ` ${t("and", wedding?.language)} ` : ""}
                    {wedding.bride_father_name ? `${t("mr", wedding?.language)} ${wedding.bride_father_name}` : ""}
                  </p>
                )}
              </div>
              
              <div className="relative z-10 flex items-center justify-center w-full my-6 md:my-9">
                 <span className="font-playfair italic font-normal text-[clamp(24px,5.5vw,42px)] text-[#C8912A]/90 leading-none">&amp;</span>
              </div>
              
              <div className="relative z-10 w-full flex flex-col items-center text-center">
                <h2 className="font-playfair font-normal text-[clamp(28px,7.5vw,64px)] leading-[1.15] text-white tracking-[1px] md:tracking-[1.5px] drop-shadow-lg m-0">{wedding?.groom_name || "Groom"}</h2>
                {(wedding?.groom_father_name || wedding?.groom_mother_name) && (
                  <p className="font-lora text-[clamp(12px,3.2vw,16px)] leading-[1.5] text-white/65 mt-2.5 md:mt-3 tracking-[2px] md:tracking-[2.5px] uppercase">
                    {t("sonOf", wedding?.language)} {wedding.groom_mother_name ? `${t("mrs", wedding?.language)} ${wedding.groom_mother_name}` : ""}
                    {wedding.groom_mother_name && wedding.groom_father_name ? ` ${t("and", wedding?.language)} ` : ""}
                    {wedding.groom_father_name ? `${t("mr", wedding?.language)} ${wedding.groom_father_name}` : ""}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="relative z-10 w-full flex flex-col items-center text-center">
                <h2 className="font-playfair font-normal text-[clamp(28px,7.5vw,64px)] leading-[1.15] text-white tracking-[1px] md:tracking-[1.5px] drop-shadow-lg m-0">{wedding?.groom_name || "Groom"}</h2>
                {(wedding?.groom_father_name || wedding?.groom_mother_name) && (
                  <p className="font-lora text-[clamp(12px,3.2vw,16px)] leading-[1.5] text-white/65 mt-2.5 md:mt-3 tracking-[2px] md:tracking-[2.5px] uppercase">
                    {t("sonOf", wedding?.language)} {wedding.groom_mother_name ? `${t("mrs", wedding?.language)} ${wedding.groom_mother_name}` : ""}
                    {wedding.groom_mother_name && wedding.groom_father_name ? ` ${t("and", wedding?.language)} ` : ""}
                    {wedding.groom_father_name ? `${t("mr", wedding?.language)} ${wedding.groom_father_name}` : ""}
                  </p>
                )}
              </div>
              
              <div className="relative z-10 flex items-center justify-center w-full my-6 md:my-9">
                 <span className="font-playfair italic font-normal text-[clamp(24px,5.5vw,42px)] text-[#C8912A]/90 leading-none">&amp;</span>
              </div>
              
              <div className="relative z-10 w-full flex flex-col items-center text-center">
                <h2 className="font-playfair font-normal text-[clamp(28px,7.5vw,64px)] leading-[1.15] text-white tracking-[1px] md:tracking-[1.5px] drop-shadow-lg m-0">{wedding?.bride_name || "Bride"}</h2>
                {(wedding?.bride_father_name || wedding?.bride_mother_name) && (
                  <p className="font-lora text-[clamp(12px,3.2vw,16px)] leading-[1.5] text-white/65 mt-2.5 md:mt-3 tracking-[2px] md:tracking-[2.5px] uppercase">
                    {t("daughterOf", wedding?.language)} {wedding.bride_mother_name ? `${t("mrs", wedding?.language)} ${wedding.bride_mother_name}` : ""}
                    {wedding.bride_mother_name && wedding.bride_father_name ? ` ${t("and", wedding?.language)} ` : ""}
                    {wedding.bride_father_name ? `${t("mr", wedding?.language)} ${wedding.bride_father_name}` : ""}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Official Couple Hashtag — strictly omitted if not filled */}
          {hasHashtag && (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={revealVariants}
              className="mt-12 flex flex-col items-center justify-center w-full"
            >
              <div
                className="relative inline-flex items-center justify-center gap-3 md:gap-4 px-6 py-2.5 rounded-full select-text"
                style={{
                  background: "linear-gradient(135deg, rgba(200, 145, 42, 0.12) 0%, rgba(13, 42, 51, 0.45) 100%)",
                  border: "1px solid rgba(200, 145, 42, 0.4)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.3)"
                }}
              >
                <span className="w-6 md:w-10 h-[1px] bg-gradient-to-r from-transparent to-[#FFD98A]/70" />
                <span className="text-[#FFD98A] text-xs">✦</span>
                <span className="font-montserrat font-medium text-[clamp(14px,3.8vw,18px)] tracking-[2.5px] sm:tracking-[3.5px] text-[#FFEBB4] uppercase drop-shadow-[0_2px_8px_rgba(200,145,42,0.4)]">
                  {formattedHashtag}
                </span>
                <span className="text-[#FFD98A] text-xs">✦</span>
                <span className="w-6 md:w-10 h-[1px] bg-gradient-to-l from-transparent to-[#FFD98A]/70" />
              </div>
            </motion.div>
          )}

        </motion.div>

      </div>
    </section>
  );
}
