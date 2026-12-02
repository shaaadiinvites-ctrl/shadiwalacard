export interface Project3Theme {
  id: string;
  bgGradientClass: string;
  bgImageClass: string;
  defaultBgImage: string;
  footerImage: string;
  footerImageAlt: string;
  footerBlendMode?: "multiply" | "screen" | "normal" | string;
  sectionBgColor: string;
  sectionBgTransparent: string;
  invitationTintClass: string;
  accentPrimary: string;
  accentLight: string;
  accentWarm: string;
  assets: {
    primaryFlower: string;
    secondaryFlower: string;
    accentPetals: string;
    blendScreen?: boolean;
  };
  demoGallerySlides: {
    image: { src: string };
    title: string;
    bgColor: string;
  }[];
}

export const GRAND_PALACE_THEME: Project3Theme = {
  id: "grand-palace",
  bgGradientClass: "bg-gradient-to-b from-[#030c22] via-[#081e28] to-[#0d2a33]",
  bgImageClass: "palace-bg-responsive",
  defaultBgImage: "/project3-assets/Palace_image2.png",
  footerImage: "/project3-assets/footer_Image.png",
  footerImageAlt: "Grand Palace",
  sectionBgColor: "#09202b",
  sectionBgTransparent: "rgba(9,32,43,0)",
  invitationTintClass: "via-[#1e5064]/35",
  accentPrimary: "#C8912A",
  accentLight: "#FFD98A",
  accentWarm: "#FFEBB4",
  assets: {
    primaryFlower: "/project3-assets/champagne_lotus.png",
    secondaryFlower: "/project3-assets/burgundy_rose.png",
    accentPetals: "/project3-assets/marigold_petals.png",
    blendScreen: false,
  },
  demoGallerySlides: [
    {
      image: { src: "/project3-assets/pre_wed_1_1785746695686.jpg" },
      title: "A Royal Promise\nThe Palace",
      bgColor: "#2b0e14",
    },
    {
      image: { src: "/project3-assets/pre_wed_2_1785746705454.jpg" },
      title: "Endless Laughter\nMarigold Canopy",
      bgColor: "#2a1e0b",
    },
    {
      image: { src: "/project3-assets/pre_wed_3_1785746715469.jpg" },
      title: "Walking Together\nGolden Hour",
      bgColor: "#301511",
    },
    {
      image: { src: "/project3-assets/pre_wed_4_1785746725930.jpg" },
      title: "Elegance\nThe Grand Staircase",
      bgColor: "#0c151c",
    },
    {
      image: { src: "/project3-assets/pre_wed_5_1785746737724.jpg" },
      title: "Quiet Moments\nIn The Garden",
      bgColor: "#0d2114",
    },
  ],
};

export const SUNSET_BEACH_THEME: Project3Theme = {
  id: "sunset-beach",
  bgGradientClass: "bg-gradient-to-b from-[#14091a] via-[#2a1226] to-[#3b1822]",
  bgImageClass: "beach-bg-responsive",
  defaultBgImage: "/sunset-beach-assets/beach-hero.jpg",
  footerImage: "/sunset-beach-assets/beach-footer.jpg",
  footerImageAlt: "Goa Sunset Beach Mandap",
  sectionBgColor: "#1a0d1c",
  sectionBgTransparent: "rgba(26,13,28,0)",
  invitationTintClass: "via-[#5e2230]/30",
  accentPrimary: "#E07A5F",
  accentLight: "#FFD4B2",
  accentWarm: "#FFEAD6",
  assets: {
    primaryFlower: "/sunset-beach-assets/frangipani_gold.webp",
    secondaryFlower: "/sunset-beach-assets/hibiscus_coral.webp",
    accentPetals: "/sunset-beach-assets/palm_frond.webp",
    blendScreen: false,
  },
  demoGallerySlides: [
    {
      image: { src: "/sunset-beach-assets/pre_wed_1.webp" },
      title: "Golden Shoreline\nGoa Sunset",
      bgColor: "#2c1218",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_2.webp" },
      title: "Beneath The Palms\nTwilight Glow",
      bgColor: "#2b1910",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_3.webp" },
      title: "Seaside Vows\nArabian Sea",
      bgColor: "#33141c",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_4.webp" },
      title: "Written In The Sky\nDusk Sparklers",
      bgColor: "#1b1024",
    },
  ],
};

export const CRIMSON_SUNSET_BEACH_THEME: Project3Theme = {
  id: "crimson-sunset-beach",
  bgGradientClass: "bg-gradient-to-b from-[#6d8fad] via-[#1c353d] to-[#091922]",
  bgImageClass: "crimson-beach-bg-responsive",
  defaultBgImage: "/crimson-sunset-assets/beach-image3y-copy.webp",
  footerImage: "/crimson-sunset-assets/footer3.webp",
  footerImageAlt: "Crimson Sunset Goa Beach Mandap",
  footerBlendMode: "normal",
  sectionBgColor: "#091922",
  sectionBgTransparent: "rgba(9,25,34,0)",
  invitationTintClass: "via-[#0e272f]/40",
  accentPrimary: "#D99B52",
  accentLight: "#FFE2B8",
  accentWarm: "#FFF2DC",
  assets: {
    primaryFlower: "/sunset-beach-assets/frangipani_gold.webp",
    secondaryFlower: "/sunset-beach-assets/hibiscus_coral.webp",
    accentPetals: "/sunset-beach-assets/palm_frond.webp",
    blendScreen: false,
  },
  demoGallerySlides: [
    {
      image: { src: "/sunset-beach-assets/pre_wed_1.webp" },
      title: "Golden Shoreline\nGoa Sunset",
      bgColor: "#0b222b",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_2.webp" },
      title: "Beneath The Palms\nTwilight Glow",
      bgColor: "#1b1812",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_3.webp" },
      title: "Seaside Vows\nArabian Sea",
      bgColor: "#0e2629",
    },
    {
      image: { src: "/sunset-beach-assets/pre_wed_4.webp" },
      title: "Written In The Sky\nDusk Sparklers",
      bgColor: "#0d1d29",
    },
  ],
};
