import { useEffect, useRef, useState } from "react";
import { Arrow } from "../components/Arrow";
import { SpellDancerMedal } from "../components/SpellDancerMedal";
import { CABINET_SLOTS } from "../config";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { medalTier, type MedalTier } from "../lib/flow";
import { formatDate } from "../lib/format";
import { useStore } from "../hooks/useStore";

const t = strings.cabinet;
const SHARED_NOTICE_MS = 2200;

type Earned = { skill: Skill; earnedAt: string; tier: MedalTier };

/**
 * A wallet of slots. Only medals earned from real stored data fill a slot;
 * every other slot stays empty, waiting for a future medal.
 */
export function Cabinet() {
  const store = useStore();
  const [shared, setShared] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const earned: Earned[] = SKILLS.flatMap((skill) =>
    skill.id === "words-memorization" && store.medal
      ? [{ skill, earnedAt: store.medal.signedAt, tier: medalTier(store.attempts, store.medal.examAttemptId) }]
      : [],
  );
  const emptyCount = Math.max(CABINET_SLOTS - earned.length, 0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const share = () => {
    void navigator.clipboard?.writeText(window.location.href).catch(() => undefined);
    setShared(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShared(false), SHARED_NOTICE_MS);
  };

  return (
    <main className="cabinet page-in">
      <section className="cabinet-heading">
        <div>
          <span className="overline">{t.overline}</span>
          <h1>{t.title}</h1>
        </div>
      </section>

      <ul className="cabinet-slots">
        {earned.map(({ skill, earnedAt, tier }) => (
          <li key={skill.id} className="cabinet-slot is-filled">
            <div className="cabinet-slot-medal">
              <SpellDancerMedal tier={tier} />
            </div>
            <strong>{skill.medalName}</strong>
            <small>{formatDate(earnedAt)}</small>
          </li>
        ))}
        {Array.from({ length: emptyCount }, (_, index) => (
          <li key={`empty-${index}`} className="cabinet-slot">
            <span className="cabinet-slot-shape" aria-hidden="true" />
            <strong>{t.emptySlot}</strong>
            <span className="cabinet-slot-mark" aria-hidden="true" />
          </li>
        ))}
      </ul>

      <section className="cabinet-share">
        <div>
          <span className="overline">{t.shareOverline}</span>
          <p>{t.shareLine}</p>
        </div>
        <button type="button" onClick={share}>
          {shared ? t.shared : t.share} <Arrow up />
        </button>
      </section>
    </main>
  );
}
