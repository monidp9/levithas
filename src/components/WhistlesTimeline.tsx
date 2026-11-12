import type { MouseEvent } from "react";
import { Link } from "react-router-dom";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { WHISTLE_PHASES, whistleStepOpen } from "../lib/whistleFlow";

const t = strings.whistles;

type Props = {
  /** The Cheerful Whistles step in the URL. */
  step: string;
  /** Runs before following a link, and may stop it. */
  onLeave?: (event: MouseEvent, to: string) => void;
};

/** The phases of Cheerful Whistles as a timeline, drawn like Words Master's. */
export function WhistlesTimeline({ step, onLeave }: Props) {
  const store = useStore();
  const current = WHISTLE_PHASES.findIndex((phase) => phase === step);

  return (
    <ol className="words-timeline" aria-label={t.phasesLabel}>
      {WHISTLE_PHASES.map((phase, index) => {
        const state = index === current ? "is-current" : index < current ? "is-done" : "";
        const content = (
          <>
            <span className="words-timeline-dot" aria-hidden="true" />
            <span className="words-timeline-label">{t.steps[phase]}</span>
          </>
        );
        return (
          <li key={phase} className={state} aria-current={index === current ? "step" : undefined}>
            {index !== current && whistleStepOpen(store, phase) ? (
              <Link
                className="words-timeline-link"
                to={`/whistles/${phase}`}
                onClick={(event) => onLeave?.(event, `/whistles/${phase}`)}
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
