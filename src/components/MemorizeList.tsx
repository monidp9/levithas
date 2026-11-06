type Props = {
  words: readonly string[];
};

export function MemorizeList({ words }: Props) {
  return (
    <ol className="memorize-list">
      {words.map((word, i) => (
        <li key={word}>
          <span className="memorize-index mono">{i + 1}</span>
          <span className="memorize-word mono">{word}</span>
        </li>
      ))}
    </ol>
  );
}
