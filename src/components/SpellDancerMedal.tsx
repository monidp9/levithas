import shiny from "../assets/medals/spell-dancer-1-shiny.png";
import silver from "../assets/medals/spell-dancer-2-silver.png";
import standard from "../assets/medals/spell-dancer-3-standard.png";
import { MEDAL_SPARKLES } from "../config";
import type { MedalTier } from "../lib/flow";

const IMAGES: Record<MedalTier, string> = { shiny, silver, standard };

type Props = { tier: MedalTier };

/**
 * The Spell Dancer Medal of a given tier, with its animation: a fluid shine on the shiny
 * one, sparkles on the silver one, none on the standard one. The Exam and the Cabinet share it.
 */
export function SpellDancerMedal({ tier }: Props) {
  const image = IMAGES[tier];
  const mask = `url("${image}")`;

  // Decorative: each screen puts words beside the Medal.
  return (
    <div className="medal-object has-image">
      <div className={`medal-art is-${tier}`}>
        <img src={image} alt="" width={380} height={700} decoding="async" />
        {tier === "shiny" ? (
          <div className="medal-fluid" style={{ maskImage: mask, WebkitMaskImage: mask }}>
            <span />
            <span />
          </div>
        ) : null}
        {tier === "silver" ? (
          <div className="medal-sparkles">
            {Array.from({ length: MEDAL_SPARKLES }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
