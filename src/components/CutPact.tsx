import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { strings } from "../content/strings";
import { dragProgress, isCut, keyProgress } from "../lib/cut";

const t = strings.welcome;

type Props = {
  /** The line printed on the lower half of the sheet. */
  signedLine: string;
  /** The student's number, printed under the signed line when known. */
  numberLine: string | null;
  cut: boolean;
  onCut: () => void;
};

/**
 * The signed Pact as a sheet with a pair of scissors on its fold. Dragging them across
 * opens the sheet; reaching the far end cuts it. Only the handle responds, so a tap on
 * the sheet does nothing, and letting go early springs the scissors back.
 */
export function CutPact({ signedLine, numberLine, cut, onCut }: Props) {
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; progress: number; travel: number } | null>(null);

  const move = (next: number) => {
    setProgress(next);
    if (isCut(next)) {
      drag.current = null;
      setDragging(false);
      onCut();
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const handle = event.currentTarget;
    const sheet = handle.parentElement;
    if (!sheet) return;
    handle.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, progress, travel: sheet.clientWidth - handle.offsetWidth };
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    move(dragProgress(drag.current.progress, event.clientX - drag.current.x, drag.current.travel));
  };

  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    setProgress(0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = keyProgress(progress, event.key);
    if (next === progress) return;
    event.preventDefault();
    move(next);
  };

  const state = cut ? " is-cut" : dragging ? " is-dragging" : "";

  return (
    <div className={`cut-pact${state}`} style={{ "--cut": progress } as CSSProperties}>
      <p id="cut-warning" className="cut-warning">
        {t.cutWarning}
      </p>
      <div className="cut-stage">
        <div className="cut-sheet">
          <div className="cut-half cut-half-top">{t.cutSheetTitle}</div>
          <div className="cut-half cut-half-bottom">
            <span>{signedLine}</span>
            {numberLine ? <span className="cut-number">{numberLine}</span> : null}
          </div>
          {cut ? null : (
            <div
              className="cut-handle"
              role="slider"
              tabIndex={0}
              aria-label={t.cutLabel}
              aria-describedby="cut-warning"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress * 100)}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={release}
              onPointerCancel={release}
              onKeyDown={onKeyDown}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
              </svg>
            </div>
          )}
        </div>
      </div>
      <span className="cut-hint">{t.cutHint}</span>
    </div>
  );
}
