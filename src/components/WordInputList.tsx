import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { LIST_SIZE } from "../config";
import { strings } from "../content/strings";

type Props = {
  submitLabel: string;
  onSubmit: (answers: string[]) => void;
  /** Visible number next to each input; defaults to 01..10. */
  labelFor?: (index: number) => string;
};

const defaultLabel = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Ten recall inputs. Enter moves to the next input; Enter on the last one only
 * moves focus to the submit button, so submitting always takes a deliberate tap.
 */
export function WordInputList({ submitLabel, onSubmit, labelFor = defaultLabel }: Props) {
  const [values, setValues] = useState<string[]>(() => Array<string>(LIST_SIZE).fill(""));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const submit = useRef<HTMLButtonElement | null>(null);

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const next = inputs.current[i + 1];
    if (next) next.focus();
    else submit.current?.focus();
  };

  const onFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form className="recall-form" onSubmit={onFormSubmit} noValidate>
      <ol className="recall-list">
        {values.map((value, i) => (
          <li key={i}>
            <label className="recall-index" htmlFor={`recall-${i}`}>
              {labelFor(i)}
            </label>
            <input
              id={`recall-${i}`}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              className="recall-input"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={i === LIST_SIZE - 1 ? "done" : "next"}
              aria-label={strings.words.recall.inputLabel(labelFor(i))}
              value={value}
              autoFocus={i === 0}
              onKeyDown={onKeyDown(i)}
              onChange={(e) => {
                const v = e.target.value;
                setValues((prev) => prev.map((p, j) => (j === i ? v : p)));
              }}
            />
          </li>
        ))}
      </ol>
      <div className="words-actions">
        <button ref={submit} type="submit" className="button-ink">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
