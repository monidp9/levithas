import type { CSSProperties } from "react";
import { MEDAL_EDGE_LAYERS, MEDAL_SPARKLES } from "../config";
import type { MedalTier } from "../lib/flow";

export type MedalImages = Record<MedalTier, string>;

type Props = {
  images: MedalImages;
  tier: MedalTier;
  /** Turns once in 3D as it appears: copies of the picture stacked behind it give it a solid edge. */
  turning?: boolean;
};

/**
 * A picture Medal of a given tier, with its animation: a fluid shine on the shiny
 * one, sparkles on the silver one, none on the standard one. Spell Dancer and Song Caller
 * are both drawn on this, so they move the same way.
 */
export function PictureMedal({ images, tier, turning = false }: Props) {
  const image = images[tier];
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
