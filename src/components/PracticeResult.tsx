import type { ReactNode } from "react";
import { strings } from "../content/strings";
import { markForward, markReverse } from "../lib/exam";
import { MarkIcon } from "./MarkIcon";
import { ScoreMeter } from "./ScoreMeter";

const t = strings.words.practice;
const answers = strings.words.answers;

type Props = {
  words: readonly string[];
  forward: readonly string[];
  reverse: readonly string[];
  /** The next action, shown between the scores and the list. */
  children: ReactNode;
};

function Mark({ ok }: { ok: boolean }) {
  return (
    <td className={ok ? "is-correct" : "is-wrong"}>
      <MarkIcon ok={ok} />
      <span className="visually-hidden">{ok ? answers.correct : answers.wrong}</span>
    </td>
  );
}

/** A round's two scores, then the list in its original order with a mark per direction. */
export function PracticeResult({ words, forward, reverse, children }: Props) {
  const inOrder = markForward(words, forward);
  // Marks are by answer position; reversed here so each one lines up with its word.
  const inReverse = markReverse(words, reverse).reverse();
  const total = words.length;
  const forwardScore = inOrder.filter(Boolean).length;
  const reverseScore = inReverse.filter(Boolean).length;

  return (
    <>
      <h1 className="visually-hidden">{t.resultTitle(forwardScore, reverseScore, total)}</h1>
      <div className="practice-scores">
        <div>
          <span className="overline">{t.modes.forward.toUpperCase()}</span>
          <ScoreMeter score={forwardScore} total={total} />
        </div>
        <div>
          <span className="overline">{t.modes.reverse.toUpperCase()}</span>
          <ScoreMeter score={reverseScore} total={total} />
        </div>
      </div>
      {children}
      <table className="practice-list">
        <thead>
          <tr>
            <th scope="col" className="overline">
              {t.listOverline}
            </th>
            <th scope="col" className="overline">
              {t.columns.forward}
            </th>
            <th scope="col" className="overline">
              {t.columns.reverse}
            </th>
          </tr>
        </thead>
        <tbody>
          {words.map((word, i) => (
            <tr key={word}>
              <th scope="row">{word}</th>
              <Mark ok={inOrder[i] === true} />
              <Mark ok={inReverse[i] === true} />
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
