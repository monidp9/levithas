import { useEffect, useRef, useState } from "react";
import { CUT_CLOSE_MS } from "../config";
import { strings } from "../content/strings";
import { formatDate } from "../lib/format";
import { storage } from "../lib/storage";
import { CutPact } from "./CutPact";

const t = strings.welcome;

type Props = {
  /** When the Pact was signed; null while there is no Pact to give up. */
  signedAt: string | null;
};

/**
 * Footer word on Welcome. It opens the signed Pact for the student to cut. The cut wipes
 * every local record, the Pact included, and the dialog closes once the halves have fallen.
 * It stays mounted and remembers the date it shows, so the wipe cannot end that fall early.
 */
export function GiveUp({ signedAt }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [cut, setCut] = useState(false);
  const [sheetDate, setSheetDate] = useState(signedAt);
  if (signedAt && signedAt !== sheetDate) setSheetDate(signedAt);

  useEffect(() => {
    if (!cut) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => dialog.current?.close(), still ? 0 : CUT_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [cut]);

  const onCut = () => {
    setCut(true);
    storage.resetAll();
    navigator.vibrate?.(30);
  };

  const onClose = () => {
    setCut(false);
    setAttempt((n) => n + 1);
  };

  return (
    <>
      {signedAt ? (
        <button type="button" className="text-button give-up" onClick={() => dialog.current?.showModal()}>
          {t.giveUp}
        </button>
      ) : null}
      <dialog
        ref={dialog}
        className={`give-up-dialog${cut ? " is-cut" : ""}`}
        aria-label={t.cutLabel}
        onClose={onClose}
      >
        {sheetDate ? (
          <CutPact key={attempt} signedLine={t.pactSigned(formatDate(sheetDate))} cut={cut} onCut={onCut} />
        ) : null}
        <div className="give-up-actions">
          <button type="button" className="text-button" onClick={() => dialog.current?.close()}>
            {strings.common.cancel}
          </button>
        </div>
      </dialog>
    </>
  );
}
