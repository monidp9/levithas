import type { MedalKind, MedalPalette } from "../content/catalog";
import { MedalArtwork } from "./MedalArtwork";

type Props = { kind: MedalKind; palette: MedalPalette; large?: boolean };

/** A medal on its ribbon, drawn in CSS with an SVG motif on the face. */
export function MedalObject({ kind, palette, large = false }: Props) {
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
