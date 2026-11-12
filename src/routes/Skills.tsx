import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Arrow } from "../components/Arrow";
import { SkillCard } from "../components/SkillCard";
import { SKILLS_PER_VIEW } from "../config";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { homeState, medalTier, type MedalTier } from "../lib/flow";
import { whistlesState } from "../lib/whistleFlow";

const t = strings.skills;

/** Skills with a playable flow, by id. The others are listed but not yet open. */
const ROUTES: Partial<Record<Skill["id"], string>> = {
  "words-memorization": "/words",
  "cheerful-whistles": "/whistles",
};

type Edges = { start: boolean; end: boolean };

/**
 * The skills as a slider: a few cards at a time (one on phones), swiped or moved with
 * Previous and Next. The buttons are hidden while every card fits.
 */
export function Skills() {
  const store = useStore();
  const whistleMedal = store.whistles.medal;
  const started: Partial<Record<Skill["id"], boolean>> = {
    "words-memorization": homeState(store) !== "new",
    "cheerful-whistles": whistlesState(store) !== "new",
  };
  const completed: Partial<Record<Skill["id"], MedalTier>> = {
    "words-memorization": store.medal ? medalTier(store.attempts, store.medal.examAttemptId) : undefined,
    "cheerful-whistles": whistleMedal ? medalTier(store.whistles.attempts, whistleMedal.examAttemptId) : undefined,
  };
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState<Edges>({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft <= 1;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  // The observer reports once on start, then whenever the width changes (rotation, resize).
  useEffect(() => {
    const el = track.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const page = (direction: 1 | -1) => {
    const el = track.current;
    // The track snaps to a card, and the stylesheet makes the scroll instant under reduced motion.
    el?.scrollBy({ left: direction * el.clientWidth });
  };

  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{t.title}</h1>
      </section>
      <section className="skill-slider" aria-label={t.sliderLabel}>
        <div
          ref={track}
          className="skill-cards"
          style={{ "--per-view-wide": SKILLS_PER_VIEW } as CSSProperties}
          onScroll={measure}
        >
          {SKILLS.map((skill) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              to={ROUTES[skill.id]}
              started={started[skill.id] ?? false}
              completed={completed[skill.id]}
            />
          ))}
        </div>
        {edges.start && edges.end ? null : (
          <div className="skill-slider-nav">
            <button type="button" className="text-button" disabled={edges.start} onClick={() => page(-1)}>
              <Arrow back /> {t.previous}
            </button>
            <button type="button" className="text-button" disabled={edges.end} onClick={() => page(1)}>
              {t.next} <Arrow />
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
