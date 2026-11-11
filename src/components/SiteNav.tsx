import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { strings } from "../content/strings";

const t = strings.nav;
const ITEMS = [
  { to: "/skills", label: t.skills },
  { to: "/cabinet", label: t.cabinet },
  { to: "/manifesto", label: t.manifesto },
  { to: "/thanks", label: t.thanks },
];

type Thumb = { left: number; width: number };

/**
 * Main navigation: centred in the header on desktop, a bottom bar under 850px.
 * It sits outside the page's scroll area, so a tap on it is never taken by a scroll
 * that is still gliding. A glass thumb glides to the current page.
 */
export function SiteNav() {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [thumb, setThumb] = useState<Thumb | null>(null);
  const activeIndex = ITEMS.findIndex((item) => item.to === pathname);

  useLayoutEffect(() => {
    const measure = () => {
      const el = linkRefs.current[activeIndex];
      setThumb(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [activeIndex]);

  return (
    <nav ref={navRef} className="site-nav" aria-label={t.label}>
      {thumb ? (
        <span
          className="nav-thumb"
          aria-hidden="true"
          style={{ width: thumb.width, transform: `translate3d(${thumb.left}px, -50%, 0)` }}
        />
      ) : null}
      {ITEMS.map((item, index) => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          ref={(el) => {
            linkRefs.current[index] = el;
          }}
          className={index === activeIndex ? "is-current" : undefined}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
