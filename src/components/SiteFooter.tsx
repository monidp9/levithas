import { strings } from "../content/strings";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Logo />
        <span>{strings.brand.wordmark}</span>
      </div>
      <small>{strings.footer.line}</small>
    </footer>
  );
}
