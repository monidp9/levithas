import { WHISTLE_FLOOR_DB, WHISTLE_HOLD_MS, WHISTLE_THRESHOLD_DB } from "../config";
import { strings } from "../content/strings";
import type { MicReading } from "../hooks/useMicMeter";
import { displayDb } from "../lib/whistle";

const t = strings.whistles.meter;

/** Where a level sits on the meter, from 0 (the floor) to 1 (the loudest the mic reports). */
const position = (db: number) => displayDb(db) / -WHISTLE_FLOOR_DB;

type Props = { reading: MicReading };

/**
 * The whistle meter: the level as a vertical bar with the line to pass and the level in decibels
 * under it, beside how long a whistle has been held above the line and the longest hold. The bar turns oxblood
 * while it counts. It follows the sound with no easing, so there is no motion to reduce.
 */
export function WhistleMeter({ reading }: Props) {
  const { db, tone, heldMs, bestMs } = reading;
  const counts = tone !== null && db >= WHISTLE_THRESHOLD_DB;
  const holdFraction = Math.min(1, heldMs / WHISTLE_HOLD_MS);

  return (
    <div className={`whistle-meter${counts ? " is-counting" : ""}`}>
      <div className="whistle-level" aria-hidden="true">
        <div className="whistle-level-track">
          <div className="whistle-level-fill" style={{ transform: `scaleY(${position(db)})` }} />
          <div className="whistle-level-line" style={{ bottom: `${position(WHISTLE_THRESHOLD_DB) * 100}%` }} />
        </div>
        <strong className="whistle-db">{t.db(displayDb(db))}</strong>
      </div>
      <div className="whistle-readout">
        <div className="whistle-hold">
          <div className="countdown-row">
            <span className="overline">{t.hold}</span>
            <span className="countdown-seconds">{t.seconds(Math.min(heldMs, WHISTLE_HOLD_MS))}</span>
          </div>
          <div
            className="countdown-track"
            role="progressbar"
            aria-label={t.hold}
            aria-valuemin={0}
            aria-valuemax={WHISTLE_HOLD_MS / 1000}
            aria-valuenow={Math.round(Math.min(heldMs, WHISTLE_HOLD_MS) / 100) / 10}
          >
            <div className="whistle-hold-fill" style={{ transform: `scaleX(${holdFraction})` }} />
          </div>
        </div>
        <p className="whistle-stat">
          <span className="overline">{t.best}</span> <span>{t.seconds(bestMs)}</span>
        </p>
      </div>
    </div>
  );
}
