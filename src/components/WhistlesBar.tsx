import { useState, type MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import { SKILLS } from "../content/catalog";
import { ExamLeave } from "./ExamLeave";
import { WhistlesTimeline } from "./WhistlesTimeline";
import { WordsExit } from "./WordsExit";

const skillName = SKILLS.find((skill) => skill.id === "cheerful-whistles")?.name;

type Props = {
  /** A try is under way: leaving through the bar asks first. */
  examRunning: boolean;
};

/** Top of every Cheerful Whistles screen: the skill's name, the timeline of its phases and a way home. */
export function WhistlesBar({ examRunning }: Props) {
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
      <WhistlesTimeline step={step} onLeave={onLeave} />
      <div className="skill-strip-actions">
        <WordsExit onLeave={onLeave} />
      </div>
      <ExamLeave to={leavingTo} onCancel={() => setLeavingTo(null)} />
    </header>
  );
}
