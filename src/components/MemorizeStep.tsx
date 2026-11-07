import { useState } from "react";
import { strings } from "../content/strings";
import { useCountdown } from "../hooks/useCountdown";
import { useWakeLock } from "../hooks/useWakeLock";
import { deadline } from "../lib/timer";
import { Countdown } from "./Countdown";
import { MemorizeList } from "./MemorizeList";

const t = strings.words.memorize;

type Props = {
  words: readonly string[];
  seconds: number;
  onDone: () => void;
};

/** Shows the list for a fixed time. The limit never extends; Done early ends it sooner. */
export function MemorizeStep({ words, seconds, onDone }: Props) {
  const [endsAt] = useState(() => deadline(seconds));
  const left = useCountdown(endsAt, onDone);
  useWakeLock(true);

  return (
    <section className="words-screen">
      <h1 className="visually-hidden">{t.title}</h1>
      <Countdown leftMs={left} totalSeconds={seconds} />
      <MemorizeList words={words} />
      <div className="words-actions">
        <button type="button" className="button-ink" onClick={onDone}>
          {t.doneEarly}
        </button>
      </div>
    </section>
  );
}
