import { SkillCard } from "../components/SkillCard";
import { RESET_WORDS_ON_OPEN } from "../config";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { storage } from "../lib/storage";

/** Skills with a playable flow, by id. The others are listed but not yet open. */
const ROUTES: Partial<Record<Skill["id"], string>> = {
  "words-memorization": "/words",
};

export function Skills() {
  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{strings.skills.title}</h1>
      </section>
      <section className="skill-cards">
        {SKILLS.map((skill, index) => (
          <SkillCard
            key={skill.id}
            skill={skill}
            order={index + 1}
            to={ROUTES[skill.id]}
            onStart={() => {
              if (RESET_WORDS_ON_OPEN) storage.resetAll();
            }}
          />
        ))}
      </section>
    </main>
  );
}
