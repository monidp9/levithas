import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { LockIcon } from "../components/LockIcon";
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
      <section className="skill-list">
        {SKILLS.map((skill, index) => {
          const to = ROUTES[skill.id];
          const body = (
            <>
              <span className="skill-order">0{index + 1}</span>
              <div className="skill-name">
                <strong>{skill.name}</strong>
                <small>{skill.note}</small>
              </div>
            </>
          );
          return to ? (
            <Link
              key={skill.id}
              className="skill-row"
              to={to}
              onClick={() => {
                if (RESET_WORDS_ON_OPEN) storage.resetAll();
              }}
            >
              {body}
              <Arrow />
            </Link>
          ) : (
            <div key={skill.id} className="skill-row is-locked">
              {body}
              <span className="skill-lock">
                <LockIcon />
                <span className="visually-hidden">{strings.skills.locked}</span>
              </span>
            </div>
          );
        })}
      </section>
    </main>
  );
}
