import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Arrow } from "./Arrow";
import { LockIcon } from "./LockIcon";
import { MarkIcon } from "./MarkIcon";
import { MedalObject } from "./MedalObject";
import { MedalPlaceholder } from "./MedalPlaceholder";
import { SongCallerMedal } from "./SongCallerMedal";
import { SpellDancerMedal } from "./SpellDancerMedal";
import type { Skill } from "../content/catalog";
import { strings } from "../content/strings";
import type { MedalTier } from "../lib/flow";

const t = strings.skills;

type Props = {
  skill: Skill;
  /** Route of the skill's flow; absent while the skill is locked. */
  to?: string;
  /** Once the skill has started, Start reads Continue. */
  started?: boolean;
  /** The tier of the earned Medal, once the skill's Exam is passed. */
  completed?: MedalTier;
};

/**
 * A skill as a card. Unlocked cards flip on tap: the front holds the name and note,
 * the back the description, the medal and Start. Only the visible side is reachable
 * by keyboard and screen readers. Locked cards show the front only and do not flip.
 * A completed card says so on the front, and its back shows the Medal as earned.
 */
export function SkillCard({ skill, to, started = false, completed }: Props) {
  const [flipped, setFlipped] = useState(false);
  const frontRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  const front = (
    <span className="skill-card-name">
      <strong>{skill.name}</strong>
      <small>{skill.note}</small>
    </span>
  );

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
          {front}
          {completed ? (
            <span className="skill-card-completed">
              <MarkIcon ok />
              {t.completed}
            </span>
          ) : null}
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
            {skill.id === "words-memorization" ? (
              <SpellDancerMedal tier={completed ?? "shiny"} />
            ) : skill.id === "cheerful-whistles" ? (
              <SongCallerMedal tier={completed ?? "shiny"} />
            ) : skill.kind && skill.palette ? (
              <MedalObject kind={skill.kind} palette={skill.palette} />
            ) : (
              <MedalPlaceholder />
            )}
          </div>
          <strong className="skill-card-medal-name">{skill.medalName}</strong>
          <p>{skill.description}</p>
          <div className="skill-card-actions">
            <Link className="button-ink" to={to} tabIndex={flipped ? 0 : -1}>
              {started ? t.continue : t.start} <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
