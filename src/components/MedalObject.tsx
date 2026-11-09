import type { MedalKind, MedalPalette } from "../content/catalog";
import { MedalArtwork } from "./MedalArtwork";

type Props = { kind: MedalKind; palette: MedalPalette };

/** A medal on its ribbon, drawn in CSS with an SVG motif, for a skill with no finished picture yet. */
export function MedalObject({ kind, palette }: Props) {
  return (
    <div className={`medal-object ${palette}`}>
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
