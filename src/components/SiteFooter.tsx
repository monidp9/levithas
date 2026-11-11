import { strings } from "../content/strings";

const t = strings.footer;

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <small className="footer-copyright">{t.copyright(new Date().getFullYear())}</small>
      <div className="footer-end">
        <small>{t.line}</small>
      </div>
    </footer>
  );
}
