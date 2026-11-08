import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { useTimeSpent } from "../hooks/useTimeSpent";
import { clockStopped } from "../lib/flow";
import { formatClock } from "../lib/timer";

const t = strings.words.clock;

/** Total time spent on Words Master, shown as a small clock. The dot shows it is still running. */
export function SkillClock() {
  const ms = useTimeSpent();
  const stopped = clockStopped(useStore());
  return (
    <div className="skill-clock" role="timer" aria-label={t.label}>
      {stopped ? null : <span className="skill-clock-dot" aria-hidden="true" />}
      <span className="skill-clock-label">{t.overline}</span>
      <span className="skill-clock-time">{formatClock(ms)}</span>
    </div>
  );
}
