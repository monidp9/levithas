import { WHISTLE_EXAM_SECONDS } from "../config";
import type { MicReading } from "../hooks/useMicMeter";
import { useCountdown } from "../hooks/useCountdown";
import { Countdown } from "./Countdown";
import { WhistleMeter } from "./WhistleMeter";

type Props = {
  reading: MicReading;
  endsAt: number;
  onExpire: () => void;
};

/** One Exam try: the time left, counted from a timestamp, above the meter. */
export function WhistleTry({ reading, endsAt, onExpire }: Props) {
  const left = useCountdown(endsAt, onExpire);
  return (
    <>
      <Countdown leftMs={left} totalSeconds={WHISTLE_EXAM_SECONDS} />
      <WhistleMeter reading={reading} />
    </>
  );
}
