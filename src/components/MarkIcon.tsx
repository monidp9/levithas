type Props = { ok: boolean };

/** A check or a cross in a circle. Decorative; the row carries a text label for screen readers. */
export function MarkIcon({ ok }: Props) {
  return (
    <svg className="mark-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d={ok ? "m7.5 12.5 3 3 6-6.5" : "m8.5 8.5 7 7m0-7-7 7"} />
    </svg>
  );
}
