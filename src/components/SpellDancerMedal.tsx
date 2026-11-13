import shiny from "../assets/medals/spell-dancer-1-shiny.png";
import silver from "../assets/medals/spell-dancer-2-silver.png";
import standard from "../assets/medals/spell-dancer-3-standard.png";
import type { MedalTier } from "../lib/flow";
import { PictureMedal, type MedalImages } from "./PictureMedal";

const IMAGES: MedalImages = { shiny, silver, standard };

/** The Spell Dancer Medal (Words Master) of a given tier. The Exam, the Cabinet and the Skill card share it. */
export function SpellDancerMedal({ tier, turning = false }: { tier: MedalTier; turning?: boolean }) {
  return <PictureMedal images={IMAGES} tier={tier} turning={turning} />;
}
