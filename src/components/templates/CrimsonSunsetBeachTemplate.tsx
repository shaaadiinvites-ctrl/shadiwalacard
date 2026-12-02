import { WeddingRecord } from "@/types/wedding";
import GrandPalaceTemplate from "@/components/templates/project3/GrandPalaceTemplate";
import { CRIMSON_SUNSET_BEACH_THEME } from "@/components/templates/project3/theme";

export default function CrimsonSunsetBeachTemplate({ wedding }: { wedding: WeddingRecord }) {
  return <GrandPalaceTemplate wedding={wedding} theme={CRIMSON_SUNSET_BEACH_THEME} />;
}
