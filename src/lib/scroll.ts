/** Marks the element that scrolls the page on phones (see Layout). */
export const SCROLL_ROOT_ATTR = "data-scroll-root";

/** Back to the top of the page: the window on desktop, the shell's scroll area on phones. */
export function scrollToTop(): void {
  window.scrollTo(0, 0);
  document.querySelector(`[${SCROLL_ROOT_ATTR}]`)?.scrollTo(0, 0);
}
