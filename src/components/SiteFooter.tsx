import { FEEDBACK_URL } from "../config";
import { strings } from "../content/strings";
import { Arrow } from "./Arrow";

const t = strings.footer;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <small className="footer-copyright">{t.copyright(new Date().getFullYear())}</small>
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
