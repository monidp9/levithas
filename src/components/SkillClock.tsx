import { strings } from "../content/strings";
import { useTimeSpent } from "../hooks/useTimeSpent";
import { formatClock } from "../lib/timer";

const t = strings.words.clock;

/** Total time spent on Words Master, shown as a small running clock. */
export function SkillClock() {
  const ms = useTimeSpent();
  return (
    <div className="skill-clock" role="timer" aria-label={t.label}>
      <span className="skill-clock-dot" aria-hidden="true" />
      <span className="skill-clock-label">{t.overline}</span>
      <span className="skill-clock-time">{formatClock(ms)}</span>
    </div>
  );
}
