/**
 * A stand-in for a Medal not yet designed: an empty disc on a ribbon, in ink on bone.
 * Decorative: the name and tier beside it say what it stands for.
 */
export function MedalPlaceholder() {
  return (
    <svg className="medal-placeholder" viewBox="0 0 120 160" aria-hidden="true">
      <path className="medal-placeholder-ribbon" d="M38 4H58L68 66H48Z" />
      <path className="medal-placeholder-ribbon" d="M62 4H82L72 66H52Z" />
      <circle className="medal-placeholder-disc" cx="60" cy="106" r="46" />
      <circle cx="60" cy="106" r="36" />
    </svg>
  );
}
