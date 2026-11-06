type Props = { className?: string };

/** The Levithas mark: two leaf strokes. Decorative; the name is always set next to it. */
export function Logo({ className }: Props) {
  return (
    <span className={className ? `logo-mark ${className}` : "logo-mark"} aria-hidden="true">
      <i />
      <i />
    </span>
  );
}
