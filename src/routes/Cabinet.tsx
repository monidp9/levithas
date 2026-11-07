import { useEffect, useRef, useState } from "react";
import { Arrow } from "../components/Arrow";
import { MedalObject } from "../components/MedalObject";
import { SKILLS, type Skill } from "../content/catalog";
import { strings } from "../content/strings";
import { formatDate } from "../lib/format";
import { useStore } from "../hooks/useStore";

const t = strings.cabinet;
const SHARED_NOTICE_MS = 2200;

type Entry = { skill: Skill; earnedAt: string | null };

export function Cabinet() {
  const store = useStore();
  const [selected, setSelected] = useState<Entry | null>(null);
  const [shared, setShared] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const entries: Entry[] = SKILLS.map((skill) => ({
    skill,
    earnedAt: skill.id === "words-memorization" && store.medal ? store.medal.signedAt : null,
  }));
  const earnedCount = entries.filter((e) => e.earnedAt).length;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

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
          <span className="overline">{t.overline(earnedCount, entries.length)}</span>
          <h1>{t.title}</h1>
        </div>
      </section>

      <section className="medal-cabinet">
        {entries.map((entry) => (
          <button
            key={entry.skill.id}
            type="button"
            className={`medal-card${entry.earnedAt ? "" : " unearned"}`}
            onClick={() => setSelected(entry)}
          >
            <div className="medal-stage">
              <span className="stage-glow" />
              <MedalObject kind={entry.skill.kind} image={entry.skill.medalImage} palette={entry.skill.palette} />
            </div>
            <div className="medal-label">
              <strong>{entry.skill.medalName}</strong>
              <span>{entry.earnedAt ? formatDate(entry.earnedAt) : t.notEarned}</span>
            </div>
          </button>
        ))}
      </section>

      <section className="cabinet-share">
        <div>
          <span className="overline">{t.shareOverline}</span>
          <p>{t.shareLine}</p>
        </div>
        <button type="button" onClick={share}>
          {shared ? t.shared : t.share} <Arrow up />
        </button>
      </section>

      {selected ? (
        <div className="detail-backdrop" onClick={() => setSelected(null)}>
          <article
            className={`medal-detail${selected.earnedAt ? "" : " unearned"}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="medal-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="detail-close"
              onClick={() => setSelected(null)}
              aria-label={t.closeLabel}
              autoFocus
            >
              {t.close}
            </button>
            <span className="overline">{selected.earnedAt ? t.earnedOverline : t.unearnedOverline}</span>
            <MedalObject kind={selected.skill.kind} image={selected.skill.medalImage} palette={selected.skill.palette} large />
            <h2 id="medal-detail-title">{selected.skill.medalName}</h2>
            <p>{selected.skill.medalLine}</p>
            <small>{selected.earnedAt ? t.earnedOn(formatDate(selected.earnedAt)) : t.keepPracticing}</small>
          </article>
        </div>
      ) : null}
    </main>
  );
}
