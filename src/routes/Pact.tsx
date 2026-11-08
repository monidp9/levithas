import { Link, Navigate } from "react-router-dom";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { signPact, storage } from "../lib/storage";

const t = strings.pact;

/** The manifest and word of honor after SIGN. Either answer returns to Welcome; declining stores nothing. No header or footer. */
export function Pact() {
  const { pact } = useStore();
  if (pact) return <Navigate to="/" replace />;

  return (
    <div className="app app-bare">
      <main className="pact page-in">
        <span className="overline">{t.overline}</span>
        <h1>
          {t.titleLead}
          <br />
          <span>{t.titleRest}</span>
        </h1>
        <p className="pact-lead">{t.lead}</p>
        {t.vows.map((vow) => (
          <p key={vow.lead} className="pact-vow">
            {vow.lead} <span>{vow.rest}</span>
          </p>
        ))}
        <div className="pact-actions">
          <button
            type="button"
            className="button-ink"
            onClick={() => storage.update((s) => signPact(s, new Date().toISOString()))}
          >
            {t.accept}
          </button>
          <Link className="text-button" to="/">
            {t.decline}
          </Link>
        </div>
      </main>
    </div>
  );
}
