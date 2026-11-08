import { Link } from "react-router-dom";
import { strings } from "../content/strings";
import { Logo } from "./Logo";

/** The wordmark row at the top of every main page. The navigation is SiteNav. */
export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-wordmark" to="/" aria-label={strings.nav.home}>
        <Logo />
      </Link>
    </header>
  );
}
