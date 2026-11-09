import { Link, Navigate } from "react-router-dom";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { currentBrowser, safariDeviceToInstallOn } from "../lib/platform";
import { signatures } from "../lib/signatures";
import { keepStorage, setSignerNumber, signPact, storage } from "../lib/storage";

const t = strings.pact;

/** The word is given locally first; the count follows and never holds it up. */
function sign() {
  storage.update((s) => signPact(s, new Date().toISOString()));
  const pactId = storage.getStore().pact?.id;
  if (!pactId) return;
  void keepStorage();
  // A browser joins the count once: signing again after cutting the Pact does not add to it.
  if (!storage.claimSignature()) return;
  void signatures.record().then((number) => {
    if (number === null) return;
    storage.update((s) => setSignerNumber(s, pactId, number, new Date().toISOString()));
  });
}

/** The manifest and word of honor after SIGN. Either answer returns to Welcome; declining stores nothing. No header or footer. */
export function Pact() {
  const { pact } = useStore();
  if (pact) return <Navigate to="/" replace />;
  const safariDevice = safariDeviceToInstallOn(currentBrowser());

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
        <div className="pact-notice">
          <p>{t.storageNotice}</p>
          {safariDevice ? <p>{t.safariNotice[safariDevice]}</p> : null}
        </div>
        <div className="pact-actions">
          <button type="button" className="button-ink" onClick={sign}>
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
