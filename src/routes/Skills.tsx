import { Link } from "react-router-dom";
import { Arrow } from "../components/Arrow";
import { SKILL_ROUTES, SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";

function SkillRow({ skill, index }: { skill: Skill; index: number }) {
  const to = SKILL_ROUTES[skill.id];
  const body = (
    <>
      <span className="skill-order">0{index + 1}</span>
      <div className="skill-name">
        <strong>{skill.name}</strong>
        <small>{skill.note}</small>
      </div>
      {to ? <Arrow /> : <span />}
    </>
  );
  return to ? (
    <Link className="skill-row" to={to}>
      {body}
    </Link>
  ) : (
    <div className="skill-row">{body}</div>
  );
}

export function Skills() {
  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{strings.skills.title}</h1>
      </section>
      <section className="skill-list">
        {SKILLS.map((skill, index) => (
          <SkillRow key={skill.id} skill={skill} index={index} />
        ))}
      </section>
    </main>
  );
}
