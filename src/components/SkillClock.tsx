import { useState } from "react";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { useTimeSpent, type SkillTime } from "../hooks/useTimeSpent";
import { formatClock } from "../lib/timer";

const t = strings.words.clock;

/**
 * Total time spent on a skill, on the back of a pill that flips on tap. The front only
 * says TIME, with a dot while the clock is running; it keeps counting on either side.
 */
export function SkillClock({ skill }: { skill: SkillTime }) {
  const ms = useTimeSpent(skill);
  const stopped = skill.stopped(useStore());
  const [flipped, setFlipped] = useState(false);
  const time = formatClock(ms);

  return (
    <button
      type="button"
      className={`skill-clock${flipped ? " is-flipped" : ""}`}
      aria-label={flipped ? t.hideLabel(time) : t.showLabel}
      aria-pressed={flipped}
      onClick={() => setFlipped((f) => !f)}
    >
      <span className="skill-clock-inner">
        <span className="skill-clock-face">
          {stopped ? null : <span className="skill-clock-dot" />}
          <span className="skill-clock-word">{t.front}</span>
        </span>
        <span className="skill-clock-face skill-clock-back">
          <span className="skill-clock-time">{time}</span>
        </span>
      </span>
    </button>
  );
}
