import { Link, type LinkProps } from "react-router-dom";

/** A navigation that looks like the primary button. */
export function ButtonLink({ className, ...rest }: LinkProps) {
  const classes = ["button", "button-primary", className].filter(Boolean).join(" ");
  return <Link className={classes} {...rest} />;
}
