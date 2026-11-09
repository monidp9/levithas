import { useState } from "react";
import { REVERSE_PAUSE_SECONDS } from "../config";
import { strings } from "../content/strings";
import { useCountdown } from "../hooks/useCountdown";
import { deadline } from "../lib/timer";
import { Countdown } from "./Countdown";

type Props = { onDone: () => void };

/**
 * A fixed wait between In Order and In Reverse recall, to make reverse recall harder.
 * It cannot be skipped and shows neither the list nor the in-order answers.
 */
export function ReversePause({ onDone }: Props) {
  const [endsAt] = useState(() => deadline(REVERSE_PAUSE_SECONDS));
  const left = useCountdown(endsAt, onDone);

  return (
    <section className="words-screen">
      <h1>{strings.words.practice.modes.reverse}</h1>
      <Countdown leftMs={left} totalSeconds={REVERSE_PAUSE_SECONDS} label={strings.words.reversePause.startsIn} />
    </section>
  );
}
