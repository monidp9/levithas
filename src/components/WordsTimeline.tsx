import { strings } from "../content/strings";

const t = strings.words;
const PHASES = ["baseline", "course", "practice", "exam"] as const;

type Props = {
  /** The Words Master step in the URL. */
  step: string;
};

/** The phases of Words Master as a timeline: earlier ones done, the current one marked. Not interactive. */
export function WordsTimeline({ step }: Props) {
  const current = PHASES.findIndex((phase) => phase === step);

  return (
    <ol className="words-timeline" aria-label={t.phasesLabel}>
      {PHASES.map((phase, index) => {
        const state = index === current ? "is-current" : index < current ? "is-done" : "";
        return (
          <li key={phase} className={state} aria-current={index === current ? "step" : undefined}>
            <span className="words-timeline-dot" aria-hidden="true" />
            {t.steps[phase]}
          </li>
        );
      })}
    </ol>
  );
}
