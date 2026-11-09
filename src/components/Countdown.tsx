import { strings } from "../content/strings";
import { displaySeconds } from "../lib/timer";

const t = strings.words.memorize;

type Props = {
  leftMs: number;
  totalSeconds: number;
  /** Overline beside the seconds; defaults to TIME LEFT. */
  label?: string;
};

/** Seconds left as a number and a thin bar that empties from right to left. */
export function Countdown({ leftMs, totalSeconds, label = t.timeLeft }: Props) {
  const seconds = displaySeconds(leftMs);
  const fraction = totalSeconds > 0 ? leftMs / (totalSeconds * 1000) : 0;
  return (
    <div className="countdown">
      <div className="countdown-row">
        <span className="overline">{label}</span>
        <span className="countdown-seconds">{t.seconds(seconds)}</span>
      </div>
      <div
        className="countdown-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={totalSeconds}
        aria-valuenow={seconds}
      >
        <div className="countdown-fill" style={{ transform: `scaleX(${fraction})` }} />
      </div>
    </div>
  );
}
