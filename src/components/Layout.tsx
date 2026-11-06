import { Outlet } from "react-router-dom";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Shell for the main pages: header, page, footer. */
export function Layout() {
  return (
    <div className="app">
      <SiteHeader />
      <Outlet />
      <SiteFooter />
    </div>
  );
}
