import { useLocation } from "react-router-dom";
import { SKILLS } from "../content/catalog";
import { strings } from "../content/strings";
import { SkillClock } from "./SkillClock";
import { WordsExit } from "./WordsExit";

const t = strings.words;
const skillName = SKILLS.find((skill) => skill.id === "words-memorization")?.name;

/**
 * Top of every Words Master screen: a strip naming the skill and the current step,
 * with the time on the skill and a way to stop beside it.
 */
export function WordsBar() {
  const { pathname } = useLocation();
  const slug = pathname.split("/")[2] ?? "";
  const step = slug in t.steps ? t.steps[slug as keyof typeof t.steps] : null;

  return (
    <header className="skill-strip">
      <div className="skill-strip-name">
        <strong>{skillName}</strong>
        {step ? <span>{step}</span> : null}
      </div>
      <div className="skill-strip-actions">
        <SkillClock />
        <WordsExit />
      </div>
    </header>
  );
}
