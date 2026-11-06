import type { MedalKind } from "../content/catalog";

const ART: Record<MedalKind, JSX.Element> = {
  focus: (
    <>
      <path className="fine" d="M22 55c17-24 39-27 56 0-17 24-39 27-56 0Z" />
      <path className="soft" d="M36 55c8-13 20-13 28 0-8 13-20 13-28 0Z" />
      <path className="fine" d="M50 16c-8 10-8 18 0 27 8-9 8-17 0-27ZM50 94c-8-10-8-18 0-27 8 9 8 17 0 27Z" />
      <circle className="solid" cx="50" cy="55" r="4" />
    </>
  ),
  craft: (
    <>
      <path className="soft" d="M23 70c7-18 14-31 28-49 2 14 0 24-7 35 13-12 21-16 33-17-7 21-23 38-43 42" />
      <path className="fine" d="M22 80c16-13 29-26 40-42M31 63c6 0 11 2 16 6M43 48c5 1 10 4 14 9" />
      <path className="solid" d="M19 77c4-2 8 0 10 4l-7 4c-3 1-6-5-3-8Z" />
    </>
  ),
  memory: (
    <>
      <path
        className="fine"
        d="M29 77c-17-13-10-35 6-37-4-17 18-27 27-14 13-6 26 10 19 22 13 13 1 34-16 30-8 12-26 10-31-2"
      />
      <path
        className="soft"
        d="M37 65c9-4 12-11 9-22M48 77c-3-10 1-18 11-23M59 54c-5-7-4-15 2-24M65 78c7-10 7-20 0-29"
      />
      <circle className="solid" cx="46" cy="43" r="3" />
      <circle className="solid" cx="59" cy="54" r="3" />
      <circle className="solid" cx="65" cy="78" r="3" />
    </>
  ),
};

/** The engraved motif on a medal face. */
export function MedalArtwork({ kind }: { kind: MedalKind }) {
  return (
    <svg className="medal-artwork" viewBox="0 0 100 110" aria-hidden="true">
      {ART[kind]}
    </svg>
  );
}
