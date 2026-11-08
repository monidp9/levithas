import { SkillCard } from "../components/SkillCard";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { clockStopped, homeState } from "../lib/flow";
import { resetSkill, storage } from "../lib/storage";

/** Skills with a playable flow, by id. The others are listed but not yet open. */
const ROUTES: Partial<Record<Skill["id"], string>> = {
  "words-memorization": "/words",
};

export function Skills() {
  const store = useStore();
  const started = homeState(store) !== "new";
  // Reset clears the skill, so it is not offered before a start or once the last Exam is passed.
  const onReset =
    started && !clockStopped(store)
      ? () => storage.update((s) => resetSkill(s, new Date().toISOString()))
      : undefined;

  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{strings.skills.title}</h1>
      </section>
      <section className="skill-cards">
        {SKILLS.map((skill) => {
          const isWords = skill.id === "words-memorization";
          return (
            <SkillCard
              key={skill.id}
              skill={skill}
              to={ROUTES[skill.id]}
              timeSpentMs={isWords ? store.progress.timeSpentMs : undefined}
              started={isWords && started}
              onReset={isWords ? onReset : undefined}
            />
          );
        })}
      </section>
    </main>
  );
}
