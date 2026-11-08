import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "./Arrow";
import { LockIcon } from "./LockIcon";
import { MedalObject } from "./MedalObject";
import type { Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { formatClock } from "../lib/timer";

const t = strings.skills;

type Props = {
  skill: Skill;
  /** Route of the skill's flow; absent while the skill is locked. */
  to?: string;
  /** Once the skill has started, Start reads Continue. */
  started?: boolean;
  /** Offered once the skill has started: clears its progress and leaves the student on the card. */
  onReset?: () => void;
  /** Total time spent on the skill; highlighted on the front once there is any. */
  timeSpentMs?: number;
};

/**
 * A skill as a card. Unlocked cards flip on tap: the front holds the name and note,
 * the back the description, the medal and Start. Only the visible side is reachable
 * by keyboard and screen readers. Locked cards show the front only and do not flip.
 */
export function SkillCard({ skill, to, started = false, onReset, timeSpentMs }: Props) {
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const startRef = useRef<HTMLAnchorElement>(null);

  const front = (
    <span className="skill-card-name">
      <strong>{skill.name}</strong>
      <small>{skill.note}</small>
    </span>
  );

  const time = timeSpentMs ? (
    <span className="skill-card-time">
      <span>{strings.words.clock.overline}</span>
      <strong>{formatClock(timeSpentMs)}</strong>
    </span>
  ) : null;

  if (!to) {
    return (
      <article className="skill-card is-locked">
        <div className="skill-card-face skill-card-front">
          {front}
          <span className="skill-card-lock">
            <LockIcon />
            <span className="visually-hidden">{t.locked}</span>
          </span>
        </div>
      </article>
    );
  }

  const flip = (next: boolean) => {
    setFlipped(next);
    // Keep focus on the side that is now visible.
    requestAnimationFrame(() => (next ? backRef.current : frontRef.current)?.focus());
  };

  const reset = () => {
    onReset?.();
    // Reset is gone after this, so focus moves to the button that replaces it as the next step.
    requestAnimationFrame(() => startRef.current?.focus());
  };

  return (
    <article className={`skill-card${flipped ? " is-flipped" : ""}`}>
      <div className="skill-card-inner">
        <button
          ref={frontRef}
          type="button"
          className="skill-card-face skill-card-front"
          aria-expanded={flipped}
          aria-hidden={flipped}
          tabIndex={flipped ? -1 : 0}
          onClick={() => flip(true)}
        >
          {time}
          {front}
        </button>
        <div className="skill-card-face skill-card-back" aria-hidden={!flipped}>
          <button
            ref={backRef}
            type="button"
            className="skill-card-flip-back"
            aria-label={t.flipBackLabel(skill.name)}
            tabIndex={flipped ? 0 : -1}
            onClick={() => flip(false)}
          />
          <span className="overline">{t.medalOverline}</span>
          <div className="skill-card-medal">
            <MedalObject kind={skill.kind} image={skill.medalImage} palette={skill.palette} />
          </div>
          <strong className="skill-card-medal-name">{skill.medalName}</strong>
          <p>{skill.description}</p>
          <div className="skill-card-actions">
            <Link ref={startRef} className="button-ink" to={to} tabIndex={flipped ? 0 : -1}>
              {started ? t.continue : t.start} <Arrow />
            </Link>
            {onReset ? (
              <button type="button" className="text-button" tabIndex={flipped ? 0 : -1} onClick={reset}>
                {t.reset}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
