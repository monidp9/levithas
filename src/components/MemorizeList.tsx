type Props = {
  words: readonly string[];
};

export function MemorizeList({ words }: Props) {
  return (
    <ol className="memorize-list">
      {words.map((word, i) => (
        <li key={word}>
          <span className="memorize-index">{String(i + 1).padStart(2, "0")}</span>
          <span className="memorize-word">{word}</span>
        </li>
      ))}
    </ol>
  );
}
