import { MusicPlayer } from '@/components/ui/MusicPlayer';
import RubyCurtainOverlay from '@/components/RubyCurtainOverlay';
import Link from "next/link";
import { HeroSection } from "@/components/templates/project3/HeroSection";
import { InvitationSection } from "@/components/templates/project3/InvitationSection";
import { CeremonySection } from "@/components/templates/project3/CeremonySection";
import { CountdownSection } from "@/components/templates/project3/CountdownSection";
import { Starfield } from "@/components/templates/project3/Starfield";
import { Fireflies } from "@/components/templates/project3/Fireflies";
import { FlowersOverlay } from "@/components/templates/project3/FlowersOverlay";
import { GallerySection } from "@/components/templates/project3/GallerySection";
import { SUNSET_BEACH_THEME } from "@/components/templates/project3/theme";
import Watermark from "@/components/Watermark";

import type { Metadata } from "next";
import type { WeddingRecord } from "@/types/wedding";

export const metadata: Metadata = {
  title: "The Sunset Beach Wedding — Goa Destination Digital Invite Demo 🌅",
  description: "Experience a golden-hour Goa destination wedding digital invitation. Features 1-tap Google Maps venue navigation, tropical sunset animations, music, and RSVP.",
  openGraph: {
    type: "website",
    url: "https://shadiwalacard.com/demo/sunset-beach",
    title: "The Sunset Beach Wedding — Goa Destination Digital Invite Demo 🌅",
    description: "Experience a golden-hour Goa destination wedding digital invitation with 1-tap venue navigation and tropical animations.",
    siteName: "ShadiwalaCard",
    images: [
      {
        url: "/sunset-beach-assets/cover.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "The Sunset Beach Wedding Goa Destination Digital Invite Demo",
      },
    ],
  },
};

const demoWedding: WeddingRecord = {
  id: "demo-sunset-beach",
  slug: "demo-sunset-beach",
  template_id: "sunset-beach",
  bride_name: "Ananya",
  groom_name: "Rohan",
  name_order: "groom_first",
  hashtag: "#RohanKiAnanya",
  bride_mother_name: "Kavita Malhotra",
  bride_father_name: "Vikram Malhotra",
  groom_mother_name: "Neeta Kapoor",
  groom_father_name: "Rajiv Kapoor",
  rsvp1_name: "Mr. & Mrs. Malhotra",
  rsvp1_phone: "+91 98765 43210",
  rsvp2_name: "The Kapoor Family",
  rsvp2_phone: "+91 87654 32109",
  events: [
    {
      name: "Mehendi",
      customName: "Sundowner Mehendi",
      date: "2026-12-12",
      time: "15:30",
      venue: "Taj Exotica Resort & Spa, Benaulim, Goa",
      mapsLink: "https://maps.google.com/?q=Taj+Exotica+Goa",
      dressCode: "Tropical Resort Chic",
      notes: "By the palm lawns overlooking the Arabian Sea",
    },
    {
      name: "Sangeet",
      customName: "Starlight Beach Sangeet",
      date: "2026-12-12",
      time: "20:00",
      venue: "W Goa, Vagator Beach, Goa",
      mapsLink: "https://maps.google.com/?q=W+Goa+Vagator",
      dressCode: "Indo-Western Shimmer",
      notes: "Cocktails, music & dancing under the stars",
    },
    {
      name: "Shaadi",
      customName: "Sunset Beach Pheras",
      date: "2026-12-13",
      time: "17:00",
      venue: "Alila Diwa Goa, Majorda Beach, Goa",
      mapsLink: "https://maps.google.com/?q=Alila+Diwa+Goa",
      dressCode: "Pastels & Ivory",
      notes: "Barefoot vows by the ocean followed by seaside dinner",
      isMainEvent: true,
    },
  ],
  language: "en",
};

export default function SunsetBeachDemo() {
  const theme = SUNSET_BEACH_THEME;

  return (
    <main className="relative flex min-h-screen flex-col w-full">
      <RubyCurtainOverlay wedding={demoWedding} />
      <div className="fixed top-4 left-4 z-[9000]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white transition-all hover:scale-105 active:scale-95 shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
          style={{
            background: 'rgba(20, 9, 26, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            textDecoration: 'none',
          }}
          aria-label="Back to ShadiwalaCard website"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </Link>
      </div>

      <Watermark />
      <div className={`fixed inset-0 z-[-3] ${theme.bgGradientClass}`} />

      <div
        className={`absolute inset-0 z-[-1] bg-no-repeat pointer-events-none ${theme.bgImageClass}`}
        style={{
          backgroundImage: `url("${theme.defaultBgImage}")`,
        }}
      ></div>

      <Starfield />
      <Fireflies />
      <FlowersOverlay theme={theme} />

      <HeroSection wedding={demoWedding} theme={theme} />
      <InvitationSection wedding={demoWedding} theme={theme} />
      <CeremonySection events={demoWedding.events} language={demoWedding.language} theme={theme} />
      <CountdownSection wedding={demoWedding} theme={theme} />
      <GallerySection galleryUrls={[]} isDemo={true} wedding={demoWedding} theme={theme} />

      <div className="fixed bottom-0 left-0 right-0 p-4 z-[9000] flex justify-center bg-gradient-to-t from-[#14091a] via-[#14091acc] to-transparent pointer-events-none pb-6">
        <Link
          href="/cart?template=sunset-beach"
          className="pointer-events-auto shadow-[0_10px_30px_rgba(224,122,95,0.35)] bg-gradient-to-r from-[#E07A5F] to-[#FFD4B2] text-[#240b12] font-bold text-[1.1rem] px-10 py-3 rounded-full transition-transform hover:scale-105 active:scale-95"
          style={{ letterSpacing: '0.5px' }}
        >
          Buy Now (₹699)
        </Link>
      </div>
      <MusicPlayer />
    </main>
  );
}
