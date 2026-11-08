import { useLocation } from "react-router-dom";
import { SKILLS } from "../content/catalog";
import { SkillClock } from "./SkillClock";
import { WordsExit } from "./WordsExit";
import { WordsTimeline } from "./WordsTimeline";

const skillName = SKILLS.find((skill) => skill.id === "words-memorization")?.name;

/**
 * Top of every Words Master screen: a strip naming the skill, with the timeline of
 * its phases, the time on the skill and a way to stop beside it.
 */
export function WordsBar() {
  const { pathname } = useLocation();
  const step = pathname.split("/")[2] ?? "";

  return (
    <header className="skill-strip">
      <div className="skill-strip-name">
        <strong>{skillName}</strong>
      </div>
      <WordsTimeline step={step} />
      <div className="skill-strip-actions">
        <SkillClock />
        <WordsExit />
      </div>
    </header>
  );
}
