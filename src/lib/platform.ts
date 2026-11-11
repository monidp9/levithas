/** Where to install Levithas from: Safari's Home Screen or Dock, or Chrome's Home Screen or app install. */
export type InstallAdvice = "safari-home" | "safari-dock" | "chrome-home" | "chrome-app";

export type BrowserInfo = {
  userAgent: string;
  maxTouchPoints: number;
  /** Already running as an app from the Home Screen, the Dock or a Chrome install. */
  installed: boolean;
};

/** Every other browser on Apple devices also says Safari in its user agent, so they are ruled out by name. */
const NOT_SAFARI = /Chrome|Chromium|CriOS|FxiOS|Firefox|EdgiOS|Edg\/|OPiOS|OPR\/|DuckDuckGo|Android/;

/** Browsers built on Chrome that name themselves, and so may not offer Chrome's menus. */
const NOT_CHROME = /Edg|OPR\/|Opera|SamsungBrowser|YaBrowser|Vivaldi|DuckDuckGo|UCBrowser|Firefox/;

/**
 * The install advice to give, or null when it does not apply. Safari can delete a site's data after a
 * stretch without visits, which an installed app is spared; Chrome is likelier to keep an installed
 * app's data when the device runs short of space. An iPad reports itself as a Mac, so its touch screen
 * is what tells them apart.
 */
export function installAdvice({ userAgent, maxTouchPoints, installed }: BrowserInfo): InstallAdvice | null {
  if (installed) return null;
  if (userAgent.includes("CriOS/")) return "chrome-home";
  if (userAgent.includes("Chrome/")) {
    if (NOT_CHROME.test(userAgent)) return null;
    return userAgent.includes("Android") ? "chrome-home" : "chrome-app";
  }
  if (!userAgent.includes("Safari/") || NOT_SAFARI.test(userAgent)) return null;
  if (/iPhone|iPad|iPod/.test(userAgent)) return "safari-home";
  if (!userAgent.includes("Macintosh")) return null;
  return maxTouchPoints > 1 ? "safari-home" : "safari-dock";
}

/** This browser, as `installAdvice` needs it. */
export function currentBrowser(): BrowserInfo {
  const nav: Navigator & { standalone?: boolean } = navigator;
  return {
    userAgent: nav.userAgent,
    maxTouchPoints: nav.maxTouchPoints,
    installed: nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches,
  };
}
