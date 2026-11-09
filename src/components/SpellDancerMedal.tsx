import type { CSSProperties } from "react";
import shiny from "../assets/medals/spell-dancer-1-shiny.png";
import silver from "../assets/medals/spell-dancer-2-silver.png";
import standard from "../assets/medals/spell-dancer-3-standard.png";
import { MEDAL_EDGE_LAYERS, MEDAL_SPARKLES } from "../config";
import type { MedalTier } from "../lib/flow";

const IMAGES: Record<MedalTier, string> = { shiny, silver, standard };

type Props = {
  tier: MedalTier;
  /** Turns once in 3D as it appears: copies of the picture stacked behind it give it a solid edge. */
  turning?: boolean;
};

/**
 * The Spell Dancer Medal of a given tier, with its animation: a fluid shine on the shiny
 * one, sparkles on the silver one, none on the standard one. The Exam and the Cabinet share it.
 */
export function SpellDancerMedal({ tier, turning = false }: Props) {
  const image = IMAGES[tier];
  const mask = `url("${image}")`;

  // Decorative: each screen puts words beside the Medal.
  const face = (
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
  );

  return (
    <div className="medal-object has-image">
      {turning ? (
        <div className={`medal-spin is-${tier}`}>
          {Array.from({ length: MEDAL_EDGE_LAYERS }, (_, index) => (
            <img
              key={index}
              className="medal-edge"
              src={image}
              alt=""
              style={{ "--medal-depth": index - MEDAL_EDGE_LAYERS / 2 } as CSSProperties}
            />
          ))}
          {face}
        </div>
      ) : (
        face
      )}
    </div>
  );
}
