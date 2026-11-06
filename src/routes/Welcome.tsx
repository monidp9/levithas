import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { Logo } from "../components/Logo";
import { strings } from "../content/strings";

const t = strings.welcome;

/** Landing: the mark, the slogan and JOIN. No header or footer. */
export function Welcome() {
  return (
    <div className="app app-bare">
      <main className="welcome page-in">
        <h1 className="visually-hidden">{strings.brand.name}</h1>
        <Logo className="welcome-logo" />
        <p className="welcome-slogan">
          {t.sloganLead}
          <br />
          <span>{t.sloganRest}</span>
        </p>
        <Link className="enter-game" to="/skills">
          {t.join} <Arrow />
        </Link>
      </main>
    </div>
  );
}
