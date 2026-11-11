import { Arrow } from "../components/Arrow";
import { FEEDBACK_URL, SUPPORT_URL } from "../config";
import { strings } from "../content/strings";

const t = strings.thanks;

/** Why Levithas has no ads, with plain links to support it on Ko-fi and to share feedback. Laid out like the Manifest. */
export function Thanks() {
  return (
    <main className="manifesto page-in">
      <article className="manifesto-article">
        <span className="overline" aria-hidden="true">
          {t.overline}
        </span>
        <div className="manifesto-column">
          <h1 className="visually-hidden">{t.title}</h1>
          {t.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <div className="thanks-links">
            {SUPPORT_URL ? (
              <a
                className="thanks-link"
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.linkLabel}
              >
                {t.link} <Arrow up />
              </a>
            ) : null}
            {FEEDBACK_URL ? (
              <a
                className="thanks-link"
                href={FEEDBACK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={strings.footer.feedbackLabel}
              >
                {strings.footer.feedback} <Arrow up />
              </a>
            ) : null}
          </div>
        </div>
      </article>
    </main>
  );
}
