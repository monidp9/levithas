type Props = { className?: string; reversed?: boolean };

/** The Levithas lockup from the logo kit. Decorative; the name is always available next to it. */
export function Logo({ className, reversed = false }: Props) {
  const file = reversed ? "lockup-horizontal-reversed.svg" : "lockup-horizontal.svg";
  return (
    <img
      className={className ? `logo-lockup ${className}` : "logo-lockup"}
      src={`${import.meta.env.BASE_URL}levithas-logo-kit/${file}`}
      alt=""
      width={398}
      height={120}
    />
  );
}
