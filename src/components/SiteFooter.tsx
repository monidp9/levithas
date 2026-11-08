import { FEEDBACK_URL } from "../config";
import { strings } from "../content/strings";
import { Arrow } from "./Arrow";
import { Logo } from "./Logo";

const t = strings.footer;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Logo reversed />
        <span className="visually-hidden">{strings.brand.name}</span>
      </div>
      <div className="footer-end">
        {FEEDBACK_URL ? (
          <a
            className="footer-feedback"
            href={FEEDBACK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.feedbackLabel}
          >
            {t.feedback} <Arrow up />
          </a>
        ) : null}
        <small>{t.line}</small>
      </div>
    </footer>
  );
}
