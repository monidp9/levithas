import { Link, NavLink } from "react-router-dom";
import { strings } from "../content/strings";
import { Logo } from "./Logo";

const t = strings.nav;
const ITEMS = [
  { to: "/", label: t.welcome },
  { to: "/skills", label: t.skills },
  { to: "/cabinet", label: t.cabinet },
  { to: "/manifesto", label: t.manifesto },
];

/** Wordmark, main navigation (a bottom bar under 850px) and the profile button. */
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
      <Link className="profile" to="/about" aria-label={t.profile}>
        {t.profileInitial}
      </Link>
    </header>
  );
}
