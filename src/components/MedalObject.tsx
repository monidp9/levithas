import type { MedalKind, MedalPalette } from "../content/catalog";
import { MedalArtwork } from "./MedalArtwork";

type Props = { kind: MedalKind; palette: MedalPalette; image?: string; large?: boolean };

/** A medal on its ribbon: a finished picture when the skill has one, otherwise drawn in CSS with an SVG motif. */
export function MedalObject({ kind, palette, image, large = false }: Props) {
  if (image) {
    // Decorative: the medal's name is always shown next to it.
    return (
      <div className={`medal-object has-image${large ? " large" : ""}`}>
        <img src={image} alt="" width={260} height={700} decoding="async" />
      </div>
    );
  }
  return (
    <div className={`medal-object ${palette}${large ? " large" : ""}`}>
      <div className="ribbon-back" />
      <div className="ribbon-fold" />
      <div className="medal-loop" />
      <div className="medal-body">
        <div className="medal-face">
          <MedalArtwork kind={kind} />
        </div>
      </div>
    </div>
  );
}
