import { SkillCard } from "../components/SkillCard";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { useStore } from "../hooks/useStore";
import { homeState } from "../lib/flow";

/** Skills with a playable flow, by id. The others are listed but not yet open. */
const ROUTES: Partial<Record<Skill["id"], string>> = {
  "words-memorization": "/words",
};

export function Skills() {
  const store = useStore();
  const started = homeState(store) !== "new";

  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{strings.skills.title}</h1>
      </section>
      <section className="skill-cards">
        {SKILLS.map((skill) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            to={ROUTES[skill.id]}
            started={skill.id === "words-memorization" && started}
          />
        ))}
      </section>
    </main>
  );
}
