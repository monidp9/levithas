import { describe, expect, it, vi } from "vitest";
import { createSignatures } from "./signatures";

const URL_BASE = "https://worker.example";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("signatures", () => {
  it("reads the count", async () => {
    const request = vi.fn(async () => json({ count: 12 }));
    expect(await createSignatures(URL_BASE, request, 1000).getCount()).toBe(12);
    expect(request).toHaveBeenCalledWith(`${URL_BASE}/count`, expect.objectContaining({ method: "GET" }));
  });

  it("records with a keepalive POST and returns the number", async () => {
    const request = vi.fn(async () => json({ count: 13 }));
    expect(await createSignatures(URL_BASE, request, 1000).record()).toBe(13);
    expect(request).toHaveBeenCalledWith(
      `${URL_BASE}/sign`,
      expect.objectContaining({ method: "POST", keepalive: true }),
    );
  });

  it("reuses the POST result instead of reading again", async () => {
    const request = vi.fn(async () => json({ count: 13 }));
    const signatures = createSignatures(URL_BASE, request, 1000);
    await signatures.record();
    expect(await signatures.getCount()).toBe(13);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it("falls back to a read when the POST failed", async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(json({}, 429))
      .mockResolvedValueOnce(json({ count: 9 }));
    const signatures = createSignatures(URL_BASE, request, 1000);
    expect(await signatures.record()).toBeNull();
    expect(await signatures.getCount()).toBe(9);
  });

  it("resolves to null on a network failure or an error status", async () => {
    const offline = vi.fn(async () => {
      throw new TypeError("offline");
    });
    expect(await createSignatures(URL_BASE, offline, 1000).getCount()).toBeNull();
    expect(await createSignatures(URL_BASE, async () => json({ count: 1 }, 500), 1000).getCount()).toBeNull();
  });

  it.each([[{}], [{ count: "12" }], [{ count: -1 }], [{ count: 1.5 }], [null]])(
    "resolves to null on the bad payload %j",
    async (body) => {
      expect(await createSignatures(URL_BASE, async () => json(body), 1000).getCount()).toBeNull();
    },
  );

  it("makes no request while the URL is empty", async () => {
    const request = vi.fn(async () => json({ count: 1 }));
    const signatures = createSignatures("", request, 1000);
    expect(await signatures.record()).toBeNull();
    expect(await signatures.getCount()).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });
});
