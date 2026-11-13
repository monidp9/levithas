import { MedalPlaceholder } from "../components/MedalPlaceholder";
import { SongCallerMedal } from "../components/SongCallerMedal";
import { SpellDancerMedal } from "../components/SpellDancerMedal";
import { CABINET_SLOTS } from "../config";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { medalTier, type MedalTier } from "../lib/flow";
import { formatDate } from "../lib/format";
import { useStore } from "../hooks/useStore";

const t = strings.cabinet;

type Earned = { skill: Skill; earnedAt: string; tier: MedalTier };

/**
 * A wallet of slots. Only medals earned from real stored data fill a slot;
 * every other slot stays empty, waiting for a future medal.
 */
export function Cabinet() {
  const store = useStore();

  const whistleMedal = store.whistles.medal;
  const earned: Earned[] = SKILLS.flatMap((skill) => {
    if (skill.id === "words-memorization" && store.medal) {
      return [{ skill, earnedAt: store.medal.signedAt, tier: medalTier(store.attempts, store.medal.examAttemptId) }];
    }
    if (skill.id === "cheerful-whistles" && whistleMedal) {
      const tier = medalTier(store.whistles.attempts, whistleMedal.examAttemptId);
      return [{ skill, earnedAt: whistleMedal.earnedAt, tier }];
    }
    return [];
  });
  const emptyCount = Math.max(CABINET_SLOTS - earned.length, 0);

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
              {skill.id === "words-memorization" ? (
                <SpellDancerMedal tier={tier} />
              ) : skill.id === "cheerful-whistles" ? (
                <SongCallerMedal tier={tier} />
              ) : (
                <MedalPlaceholder />
              )}
            </div>
            <strong>{skill.medalName}</strong>
            {/* The placeholder looks the same in every tier, so the tier is written out. */}
            {skill.id === "words-memorization" || skill.id === "cheerful-whistles" ? null : <small>{strings.words.exam.tiers[tier]}</small>}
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
    </main>
  );
}
