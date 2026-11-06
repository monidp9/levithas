import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { Logo } from "../components/Logo";
import { strings } from "../content/strings";

const t = strings.welcome;

export function Welcome() {
  return (
    <main className="home page-in">
      <section className="hero">
        <div className="hero-copy">
          <Logo className="hero-logo" />
          <h1 className="hero-name">{strings.brand.wordmark}</h1>
          <p className="hero-slogan">
            {t.titleLead} <span>{t.titleRest}</span>
          </p>
          <Link className="enter-game" to="/skills">
            {t.join} <Arrow />
          </Link>
        </div>
      </section>
    </main>
  );
}
