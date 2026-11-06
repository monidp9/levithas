import { Link, NavLink } from "react-router-dom";
import { strings } from "../content/strings";
import { Logo } from "./Logo";

const t = strings.nav;
const ITEMS = [
  { to: "/skills", label: t.skills },
  { to: "/cabinet", label: t.cabinet },
  { to: "/manifesto", label: t.manifesto },
];

/** Wordmark and main navigation (a bottom bar under 850px). */
export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-wordmark" to="/" aria-label={t.home}>
        <Logo />
        <span>{strings.brand.wordmark}</span>
      </Link>
      <nav aria-label={t.label}>
        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
