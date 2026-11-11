/** Already running as an app from the Home Screen, the Dock or a Chrome install. */
export function isInstalled(): boolean {
  const nav: Navigator & { standalone?: boolean } = navigator;
  return nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
}
