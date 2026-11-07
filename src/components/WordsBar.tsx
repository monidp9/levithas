import { SkillClock } from "./SkillClock";
import { WordsExit } from "./WordsExit";

/** Top of every Words Master screen: the way out on the left, time on the skill on the right. */
export function WordsBar() {
  return (
    <div className="words-bar">
      <WordsExit />
      <SkillClock />
    </div>
  );
}
