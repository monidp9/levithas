import { SKILLS } from "../content/catalog";
import { strings } from "../content/strings";

export function Skills() {
  return (
    <main className="skills page-in">
      <section className="page-title">
        <h1>{strings.skills.title}</h1>
      </section>
      <section className="skill-list">
        {SKILLS.map((skill, index) => (
          <div key={skill.id} className="skill-row">
            <span className="skill-order">0{index + 1}</span>
            <div className="skill-name">
              <strong>{skill.name}</strong>
              <small>{skill.note}</small>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
