import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
};

/** One full-height mobile column. The footer holds the screen's primary action. */
export function Screen({ children, footer, className }: Props) {
  return (
    <main className={className ? `screen ${className}` : "screen"}>
      <div className="screen-body">{children}</div>
      {footer ? <div className="screen-footer">{footer}</div> : null}
    </main>
  );
}
