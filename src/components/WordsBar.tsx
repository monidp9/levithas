import { useState, type MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import { SKILLS } from "../content/catalog";
import { ExamLeave } from "./ExamLeave";
import { WORDS_TIME } from "../hooks/useTimeSpent";
import { SkillClock } from "./SkillClock";
import { WordsExit } from "./WordsExit";
import { WordsTimeline } from "./WordsTimeline";

const skillName = SKILLS.find((skill) => skill.id === "words-memorization")?.name;

type Props = {
  /** A try is under way: leaving through the bar asks first. */
  examRunning: boolean;
};

/**
 * Top of every Words Master screen: a strip naming the skill, with the timeline of
 * its phases, the time on the skill and a way home beside it.
 */
export function WordsBar({ examRunning }: Props) {
  const { pathname } = useLocation();
  const step = pathname.split("/")[2] ?? "";
  const [leavingTo, setLeavingTo] = useState<string | null>(null);

  const onLeave = examRunning
    ? (event: MouseEvent, to: string) => {
        event.preventDefault();
        setLeavingTo(to);
      }
    : undefined;

  return (
    <header className="skill-strip">
      <div className="skill-strip-name">
        <strong>{skillName}</strong>
      </div>
      <WordsTimeline step={step} onLeave={onLeave} />
      <div className="skill-strip-actions">
        <SkillClock skill={WORDS_TIME} />
        <WordsExit onLeave={onLeave} />
      </div>
      <ExamLeave to={leavingTo} onCancel={() => setLeavingTo(null)} />
    </header>
  );
}
