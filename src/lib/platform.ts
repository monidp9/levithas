export type SafariDevice = "ios" | "mac";

export type BrowserInfo = {
  userAgent: string;
  maxTouchPoints: number;
  /** Already running as an app from the Home Screen or the Dock. */
  installed: boolean;
};

/** Every other browser on Apple devices also says Safari in its user agent, so they are ruled out by name. */
const NOT_SAFARI = /Chrome|Chromium|CriOS|FxiOS|Firefox|EdgiOS|Edg\/|OPiOS|OPR\/|DuckDuckGo|Android/;

/**
 * The Apple device to give install advice for, or null when it does not apply: Safari can delete a site's
 * data after a stretch without visits, which an installed app is spared. An iPad reports itself as a Mac,
 * so its touch screen is what tells them apart.
 */
export function safariDeviceToInstallOn({ userAgent, maxTouchPoints, installed }: BrowserInfo): SafariDevice | null {
  if (installed || !userAgent.includes("Safari/") || NOT_SAFARI.test(userAgent)) return null;
  if (/iPhone|iPad|iPod/.test(userAgent)) return "ios";
  if (!userAgent.includes("Macintosh")) return null;
  return maxTouchPoints > 1 ? "ios" : "mac";
}

/** This browser, as `safariDeviceToInstallOn` needs it. */
export function currentBrowser(): BrowserInfo {
  const nav: Navigator & { standalone?: boolean } = navigator;
  return {
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints,
    installed: nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches,
  };
}
