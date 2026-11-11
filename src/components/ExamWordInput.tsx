import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LIST_SIZE } from "../config";
import { strings } from "../content/strings";

type Props = {
  submitLabel: string;
  lastLabel: string;
  onSubmit: (answers: string[]) => void;
  /** Visible number of the word being asked; defaults to 01..10. */
  labelFor?: (index: number) => string;
};

const defaultLabel = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Recall in Practice and the Exam: one word at a time, in sequence. Back reopens only the word
 * just given, to fix a typo, and cannot step further back, so reverse recall cannot be filled in
 * from the other end of the list. Enter on the last word only moves focus to the button, so
 * finishing always takes a deliberate tap.
 */
export function ExamWordInput({ submitLabel, lastLabel, onSubmit, labelFor = defaultLabel }: Props) {
  const [answers, setAnswers] = useState<readonly string[]>([]);
  const [value, setValue] = useState("");
  // True right after Back, so the student cannot step back a second word.
  const [reopened, setReopened] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const index = answers.length;
  const isLast = index === LIST_SIZE - 1;
  const label = labelFor(index);
  const canGoBack = index > 0 && !reopened;

  const onFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = [...answers, value];
    if (next.length === LIST_SIZE) {
      onSubmit(next);
      return;
    }
    setAnswers(next);
    setValue("");
    setReopened(false);
    // Keeps the phone's keyboard open after a tap on the button.
    input.current?.focus();
  };

  const goBack = () => {
    if (!canGoBack) return;
    setValue(answers[index - 1] ?? "");
    setAnswers(answers.slice(0, -1));
    setReopened(true);
    input.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || !isLast) return;
    e.preventDefault();
    button.current?.focus();
  };

  return (
    <form className="recall-form exam-word" onSubmit={onFormSubmit} noValidate>
      <div className="exam-word-row">
        <label className="recall-index" htmlFor="exam-word">
          {label}
        </label>
        <input
          id="exam-word"
          ref={input}
          className="recall-input"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint={isLast ? "done" : "next"}
          aria-label={strings.words.recall.inputLabel(label)}
          value={value}
          autoFocus
          onKeyDown={onKeyDown}
          onChange={(e) => setValue(e.target.value)}
        />
      </div>
      <div className="words-actions">
        <button ref={button} type="submit" className="button-ink">
          {isLast ? lastLabel : submitLabel}
        </button>
        {canGoBack && (
          <button type="button" className="text-button" onClick={goBack}>
            {strings.words.recall.back}
          </button>
        )}
      </div>
    </form>
  );
}
