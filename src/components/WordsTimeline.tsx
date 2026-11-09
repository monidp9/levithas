import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { stepOpen, WORDS_PHASES } from "../lib/flow";

const t = strings.words;

type Props = {
  /** The Words Master step in the URL. */
  step: string;
  /** Runs before following a link, and may stop it. */
  onLeave?: (event: MouseEvent, to: string) => void;
};

/** The phases of Words Master as a timeline: the current one marked, and the open ones links to switch between. */
export function WordsTimeline({ step, onLeave }: Props) {
  const store = useStore();
  const current = WORDS_PHASES.findIndex((phase) => phase === step);

  return (
    <ol className="words-timeline" aria-label={t.phasesLabel}>
      {WORDS_PHASES.map((phase, index) => {
        const state = index === current ? "is-current" : index < current ? "is-done" : "";
        const content = (
          <>
            <span className="words-timeline-dot" aria-hidden="true" />
            <span className="words-timeline-label">{t.steps[phase]}</span>
          </>
        );
        return (
          <li key={phase} className={state} aria-current={index === current ? "step" : undefined}>
            {index !== current && stepOpen(store, phase) ? (
              <Link
                className="words-timeline-link"
                to={`/words/${phase}`}
                onClick={(event) => onLeave?.(event, `/words/${phase}`)}
              >
                {content}
              </Link>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}
