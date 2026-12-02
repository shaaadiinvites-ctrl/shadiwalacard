import { WeddingRecord } from "@/types/wedding";
import GrandPalaceTemplate from "@/components/templates/project3/GrandPalaceTemplate";
import { SUNSET_BEACH_THEME } from "@/components/templates/project3/theme";

export default function SunsetBeachTemplate({ wedding }: { wedding: WeddingRecord }) {
  return <GrandPalaceTemplate wedding={wedding} theme={SUNSET_BEACH_THEME} />;
}
