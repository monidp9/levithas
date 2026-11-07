import type { CSSProperties } from "react";
import { strings } from "../content/strings";
import { MarkIcon } from "./MarkIcon";

const t = strings.words.answers;

type Props = {
  answers: readonly string[];
  /** One flag per answer: true when it counted as correct. */
  marks: readonly boolean[];
};

/** The words the user typed, revealed one by one, each with a green check or a red cross. */
export function AnswerList({ answers, marks }: Props) {
  return (
    <div className="answers">
      <span className="overline">{t.overline}</span>
      <ol className="answer-list">
        {answers.map((answer, i) => {
          const ok = marks[i] === true;
          const text = answer.trim();
          return (
            <li key={i} className={ok ? "is-correct" : "is-wrong"} style={{ "--i": i } as CSSProperties}>
              <span className="recall-index">{String(i + 1).padStart(2, "0")}</span>
              <span className={text ? "answer-word" : "answer-word is-empty"}>{text || t.empty}</span>
              <MarkIcon ok={ok} />
              <span className="visually-hidden">{ok ? t.correct : t.wrong}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
