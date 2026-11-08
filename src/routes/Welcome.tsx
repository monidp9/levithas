import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { GiveUp } from "../components/GiveUp";
import { Logo } from "../components/Logo";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { formatDate } from "../lib/format";

const t = strings.welcome;

/** Landing: the mark, the slogan and SIGN. Once the Pact is signed, JOIN, its date and a way to give up. No nav. */
export function Welcome() {
  const { pact } = useStore();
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
        <Link className="enter-game" to={pact ? "/skills" : "/pact"}>
          {pact ? t.join : t.sign} <Arrow />
        </Link>
        {pact ? <p className="welcome-pact">{t.pactSigned(formatDate(pact.signedAt))}</p> : null}
        <footer className="welcome-footer">
          <GiveUp signedAt={pact?.signedAt ?? null} />
        </footer>
      </main>
    </div>
  );
}
