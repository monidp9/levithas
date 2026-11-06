/** Inline arrow used beside link-style buttons; `up` points to the top right. */
export function Arrow({ up = false }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={up ? "M7 17 17 7M9 7h8v8" : "M5 12h14m-5-5 5 5-5 5"} />
    </svg>
  );
}
