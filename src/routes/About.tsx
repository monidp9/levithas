import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { strings } from "../content/strings";
import { storage } from "../lib/storage";

const t = strings.about;

export function About() {
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => {
    storage.resetAll();
    setConfirming(false);
    setDone(true);
  };

  return (
    <Screen
      footer={
        confirming ? (
          <div className="confirm" role="alertdialog" aria-labelledby="reset-confirm">
            <p id="reset-confirm">{t.resetConfirm}</p>
            <Button variant="danger" onClick={reset}>
              {t.resetAction}
            </Button>
            <button type="button" className="text-link" onClick={() => setConfirming(false)}>
              {strings.common.cancel}
            </button>
          </div>
        ) : (
          <>
            {done ? (
              <p className="muted" role="status">
                {t.resetDone}
              </p>
            ) : null}
            <button type="button" className="text-link text-link-bad" onClick={() => setConfirming(true)}>
              {t.reset}
            </button>
          </>
        )
      }
    >
      <Link className="text-link back-link" to="/">
        {strings.common.back}
      </Link>
      <h1>{t.title}</h1>
      {t.paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </Screen>
  );
}
