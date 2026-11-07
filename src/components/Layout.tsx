import { Outlet } from "react-router-dom";
import { SCROLL_ROOT_ATTR } from "../lib/scroll";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SiteNav } from "./SiteNav";

/**
 * Shell for the main pages. Under 850px the page scrolls inside .app-scroll and the
 * nav is a separate bar below it, not a fixed bar on top of a scrolling page.
 */
export function Layout() {
  return (
    <div className="app app-shell">
      <SiteNav />
      <div className="app-scroll" {...{ [SCROLL_ROOT_ATTR]: "" }}>
        <SiteHeader />
        <Outlet />
        <SiteFooter />
      </div>
    </div>
  );
}
