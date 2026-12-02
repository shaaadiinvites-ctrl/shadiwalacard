import { MusicPlayer } from '@/components/ui/MusicPlayer';
import RubyCurtainOverlay from '@/components/RubyCurtainOverlay';

import { WeddingRecord } from "@/types/wedding";
import { HeroSection } from "@/components/templates/project3/HeroSection";
import { InvitationSection } from "@/components/templates/project3/InvitationSection";
import { CeremonySection } from "@/components/templates/project3/CeremonySection";
import { CountdownSection } from "@/components/templates/project3/CountdownSection";
import { Starfield } from "@/components/templates/project3/Starfield";
import { Fireflies } from "@/components/templates/project3/Fireflies";
import { FlowersOverlay } from "@/components/templates/project3/FlowersOverlay";
import { GallerySection } from "@/components/templates/project3/GallerySection";
import { GRAND_PALACE_THEME, Project3Theme } from "@/components/templates/project3/theme";

export default function GrandPalaceTemplate({
  wedding,
  theme = GRAND_PALACE_THEME,
}: {
  wedding: WeddingRecord;
  theme?: Project3Theme;
}) {
  // Use cover photo as background if provided, else default to theme image
  const bgImage = wedding.cover_photo_url || theme.defaultBgImage;

  const isBeachTheme = theme.id !== "grand-palace";

  return (
    <main className="relative flex min-h-screen flex-col w-full">
      {/* Self-contained, physics-simulated 3D Curtain & Reveal Overlay */}
      <RubyCurtainOverlay wedding={wedding} variant="ruby-velvet" />

      {/* Background container */}
      <div className={`fixed inset-0 z-[-3] ${theme.bgGradientClass}`} />
      
      {/* Theme/Cover Image Background - Absolutely positioned to the document so it scrolls away naturally */}
      <div 
        className={`absolute inset-0 z-[-1] bg-no-repeat pointer-events-none ${theme.bgImageClass}`}
        style={
          theme.id === "crimson-sunset-beach" && !wedding.cover_photo_url
            ? undefined
            : { backgroundImage: `url("${bgImage}")` }
        }
      ></div>

      {/* Canvas effects (night starfield reserved for twilight palace; sunlit beach keeps golden fireflies + bottom gallery stars) */}
      {!isBeachTheme && <Starfield />}
      <Fireflies />
      
      {/* Parallax Flowers floating across the document */}
      <FlowersOverlay theme={theme} />

      <HeroSection wedding={wedding} theme={theme} />
      <InvitationSection wedding={wedding} theme={theme} />
      <CeremonySection events={wedding.events || []} language={wedding.language} theme={theme} />
      
      {/* Only show countdown if there's a main event with a date in the future */}
      <CountdownSection wedding={wedding} theme={theme} />

      {/* OriginKit Coverflow Gallery with Mood Backgrounds & Footer */}
      <GallerySection galleryUrls={wedding.gallery_urls || []} wedding={wedding} theme={theme} />

      {/* Action Bar (Edit Link / Payment info can go here later if needed) */}
      <MusicPlayer url={wedding.music_link} />
    </main>
  );
}
