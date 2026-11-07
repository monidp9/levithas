type Props = { up?: boolean; back?: boolean };

/** Inline arrow used beside link-style buttons; `up` points to the top right, `back` points left. */
export function Arrow({ up = false, back = false }: Props) {
  const d = up ? "M7 17 17 7M9 7h8v8" : back ? "M19 12H5m5-5-5 5 5 5" : "M5 12h14m-5-5 5 5-5 5";
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
