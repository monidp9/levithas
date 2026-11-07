import type { CSSProperties } from "react";

type Props = { score: number; total: number };

/** The score set large, and a bar of `total` segments that fill one by one up to `score`. */
export function ScoreMeter({ score, total }: Props) {
  return (
    <div className="score-meter" aria-hidden="true">
      <p className="score-figure">
        <span className="score-number">{score}</span>
        <span className="score-total">/ {total}</span>
      </p>
      <ol className="score-segments">
        {Array.from({ length: total }, (_, i) => (
          <li key={i} className={i < score ? "is-filled" : undefined} style={{ "--i": i } as CSSProperties} />
        ))}
      </ol>
    </div>
  );
}
