import { describe, expect, it } from "vitest";
import { installAdvice } from "./platform";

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
const WINDOWS_CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const ANDROID_SAMSUNG =
  "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36";
const MAC_FIREFOX = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0";

const browser = (userAgent: string, maxTouchPoints = 0, installed = false) => ({
  userAgent,
  maxTouchPoints,
  installed,
});

describe("installAdvice", () => {
  it.each([
    ["Safari on an iPhone", IPHONE_SAFARI, 5, "safari-home"],
    ["Safari on a Mac", MAC_SAFARI, 0, "safari-dock"],
    ["an iPad reporting itself as a Mac", MAC_SAFARI, 5, "safari-home"],
    ["Chrome on an iPhone", IPHONE_CHROME, 5, "chrome-home"],
    ["Chrome on Android", ANDROID_CHROME, 5, "chrome-home"],
    ["Chrome on a Mac", MAC_CHROME, 0, "chrome-app"],
    ["Chrome on Windows", WINDOWS_CHROME, 0, "chrome-app"],
  ])("advises %s", (_, userAgent, touchPoints, advice) => {
    expect(installAdvice(browser(userAgent, touchPoints))).toBe(advice);
  });

  it.each([
    ["Firefox on an iPhone", IPHONE_FIREFOX],
    ["Firefox on a Mac", MAC_FIREFOX],
    ["Edge on Windows", WINDOWS_EDGE],
    ["Samsung Internet on Android", ANDROID_SAMSUNG],
  ])("does not apply to %s", (_, userAgent) => {
    expect(installAdvice(browser(userAgent))).toBeNull();
  });

  it("does not apply once installed", () => {
    expect(installAdvice(browser(IPHONE_SAFARI, 5, true))).toBeNull();
    expect(installAdvice(browser(MAC_SAFARI, 0, true))).toBeNull();
    expect(installAdvice(browser(ANDROID_CHROME, 5, true))).toBeNull();
    expect(installAdvice(browser(WINDOWS_CHROME, 0, true))).toBeNull();
  });
});
