import { useState } from "react";
import { strings } from "../content/strings";
import { useCountdown } from "../hooks/useCountdown";
import { useWakeLock } from "../hooks/useWakeLock";
import { deadline } from "../lib/timer";
import { Button } from "./Button";
import { Countdown } from "./Countdown";
import { MemorizeList } from "./MemorizeList";
import { Screen } from "./Screen";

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
    <Screen
      className="memorize"
      footer={
        <Button onClick={onDone}>{strings.memorize.doneEarly}</Button>
      }
    >
      <Countdown leftMs={left} totalSeconds={seconds} />
      <h1 className="visually-hidden">{strings.memorize.title}</h1>
      <MemorizeList words={words} />
    </Screen>
  );
}
