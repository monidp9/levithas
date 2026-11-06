import { strings } from "../content/strings";
import { displaySeconds } from "../lib/timer";

type Props = {
  leftMs: number;
  totalSeconds: number;
};

export function Countdown({ leftMs, totalSeconds }: Props) {
  const seconds = displaySeconds(leftMs);
  const fraction = totalSeconds > 0 ? leftMs / (totalSeconds * 1000) : 0;
  return (
    <div className="countdown">
      <div className="countdown-row">
        <span className="muted">{strings.memorize.timeLeft}</span>
        <span className="countdown-seconds mono" aria-live="off">
          {strings.memorize.seconds(seconds)}
        </span>
      </div>
      <div
        className="countdown-track"
        role="progressbar"
        aria-label={strings.memorize.timeLeft}
        aria-valuemin={0}
        aria-valuemax={totalSeconds}
        aria-valuenow={seconds}
      >
        <div className="countdown-fill" style={{ transform: `scaleX(${fraction})` }} />
      </div>
    </div>
  );
}
