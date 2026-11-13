import shiny from "../assets/medals/song-caller-1-shiny.png";
import silver from "../assets/medals/song-caller-2-silver.png";
import standard from "../assets/medals/song-caller-3-standard.png";
import type { MedalTier } from "../lib/flow";
import { PictureMedal, type MedalImages } from "./PictureMedal";

const IMAGES: MedalImages = { shiny, silver, standard };

/** The Song Caller Medal (Cheerful Whistles): the user's picture, in the same three tiers and animations as Spell Dancer. */
export function SongCallerMedal({ tier, turning = false }: { tier: MedalTier; turning?: boolean }) {
  return <PictureMedal images={IMAGES} tier={tier} turning={turning} />;
}
