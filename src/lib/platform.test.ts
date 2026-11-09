import { describe, expect, it } from "vitest";
import { safariDeviceToInstallOn } from "./platform";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const MAC_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE_CHROME =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.0.0 Mobile/15E148 Safari/604.1";
const IPHONE_FIREFOX =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const WINDOWS_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const MAC_FIREFOX = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0";

const browser = (userAgent: string, maxTouchPoints = 0, installed = false) => ({
  userAgent,
  maxTouchPoints,
  installed,
});

describe("safariDeviceToInstallOn", () => {
  it("finds Safari on an iPhone", () => {
    expect(safariDeviceToInstallOn(browser(IPHONE_SAFARI, 5))).toBe("ios");
  });

  it("finds Safari on a Mac", () => {
    expect(safariDeviceToInstallOn(browser(MAC_SAFARI))).toBe("mac");
  });

  it("treats an iPad reporting itself as a Mac as iOS", () => {
    expect(safariDeviceToInstallOn(browser(MAC_SAFARI, 5))).toBe("ios");
  });

  it.each([
    ["Chrome on a Mac", MAC_CHROME],
    ["Chrome on an iPhone", IPHONE_CHROME],
    ["Firefox on an iPhone", IPHONE_FIREFOX],
    ["Firefox on a Mac", MAC_FIREFOX],
    ["Chrome on Android", ANDROID_CHROME],
    ["Edge on Windows", WINDOWS_EDGE],
  ])("does not apply to %s", (_, userAgent) => {
    expect(safariDeviceToInstallOn(browser(userAgent))).toBeNull();
  });

  it("does not apply once installed", () => {
    expect(safariDeviceToInstallOn(browser(IPHONE_SAFARI, 5, true))).toBeNull();
    expect(safariDeviceToInstallOn(browser(MAC_SAFARI, 0, true))).toBeNull();
  });
});
