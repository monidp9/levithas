import { useRef } from "react";
import { strings } from "../content/strings";
import { practiceStats, type Attempt, type PracticeMode } from "../lib/attempts";

const t = strings.words.practice;
const MODES: readonly PracticeMode[] = ["forward", "reverse"];

type Props = { attempts: readonly Attempt[] };

/** A button that opens the success percentages, one per direction. Hidden until a round is scored. */
export function PracticeStats({ attempts }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stats = practiceStats(attempts);
  if (stats.forward.rounds + stats.reverse.rounds === 0) return null;

  return (
    <>
      <button type="button" className="text-button" onClick={() => dialog.current?.showModal()}>
        {t.statistics}
      </button>
      {/* A click on the backdrop lands on the dialog itself; the content sits in its own box. Esc also closes it. */}
      <dialog
        ref={dialog}
        className="practice-stats"
        aria-label={t.successRate}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="practice-stats-body">
          <h2>{t.successRate}</h2>
          <dl>
            {MODES.map((mode) => (
              <div key={mode}>
                <dt className="overline">{t.modes[mode].toUpperCase()}</dt>
                <dd className="practice-stats-percent">{t.percent(stats[mode].percent)}</dd>
              </div>
            ))}
          </dl>
          <p className="practice-stats-rounds">{t.rounds(Math.max(stats.forward.rounds, stats.reverse.rounds))}</p>
        </div>
      </dialog>
    </>
  );
}
