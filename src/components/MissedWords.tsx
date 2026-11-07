import { strings } from "../content/strings";

type Props = { words: readonly string[] };

/** The list words the user did not recall. Renders nothing when there are none. */
export function MissedWords({ words }: Props) {
  if (words.length === 0) return null;
  return (
    <div className="missed">
      <span className="overline">{strings.words.answers.missed}</span>
      <ul className="missed-list">
        {words.map((word) => (
          <li key={word}>{word}</li>
        ))}
      </ul>
    </div>
  );
}
