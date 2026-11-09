import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { GiveUp } from "../components/GiveUp";
import { Logo } from "../components/Logo";
import { strings } from "../content/strings";
import { useSignatureCount } from "../hooks/useSignatureCount";
import { useStore } from "../hooks/useStore";
import { formatCount, formatDate } from "../lib/format";

const t = strings.welcome;

/**
 * Landing: the lockup, the slogan, SIGN and the global count, above an ink band with the
 * copyright and the tagline. Once the Pact is signed, JOIN with its date under it, and a way
 * to give up in the band. No nav.
 */
export function Welcome() {
  const { pact } = useStore();
  const count = useSignatureCount();
  return (
    <div className="app app-bare">
      <main className="welcome page-in">
        <h1 className="visually-hidden">{strings.brand.name}</h1>
        <div className="welcome-hero">
          <Logo className="welcome-logo" />
          <p className="welcome-slogan">
            {t.sloganLead}
            <br />
            <span>{t.sloganRest}</span>
          </p>
          <Link className="enter-game" to={pact ? "/skills" : "/pact"}>
            {pact ? t.join : t.sign} <Arrow />
          </Link>
          <div className="welcome-signatures">
            {pact ? <p className="welcome-pact">{t.pactSigned(formatDate(pact.signedAt))}</p> : null}
            {count ? <p className="welcome-count">{t.signatureCount(formatCount(count))}</p> : null}
          </div>
        </div>
        <footer className="welcome-band">
          <div className="welcome-band-start">
            <small className="welcome-copyright">{strings.footer.copyright(new Date().getFullYear())}</small>
            <GiveUp signedAt={pact?.signedAt ?? null} />
          </div>
          <p className="welcome-tagline">{t.tagline}</p>
        </footer>
      </main>
    </div>
  );
}
