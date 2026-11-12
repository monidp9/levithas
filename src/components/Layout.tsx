import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useStore } from "../hooks/useStore";
import { SCROLL_ROOT_ATTR } from "../lib/scroll";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SiteNav } from "./SiteNav";

/** Routes in focus mode: no wordmark, nav or footer, only the screen itself. */
const FOCUS_ROUTES = [
  "/words/baseline",
  "/words/course",
  "/words/practice",
  "/words/exam",
  "/whistles/course",
  "/whistles/practice",
  "/whistles/exam",
];

/**
 * Shell for the main pages. Under 850px the page scrolls inside .app-scroll and the
 * nav is a separate bar below it, not a fixed bar on top of a scrolling page.
 * Nothing behind JOIN opens until the Pact is signed.
 */
export function Layout() {
  const { pathname } = useLocation();
  const signed = useStore().pact !== null;
  if (!signed) return <Navigate to="/pact" replace />;

  const focus = FOCUS_ROUTES.includes(pathname);

  return (
    <div className="app app-shell">
      {focus ? null : <SiteNav />}
      <div className="app-scroll" {...{ [SCROLL_ROOT_ATTR]: "" }}>
        {focus ? null : <SiteHeader />}
        <Outlet />
        {focus ? null : <SiteFooter />}
      </div>
    </div>
  );
}
