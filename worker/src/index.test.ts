import { describe, expect, it } from "vitest";
import { handle, type Env } from "./index";

const ORIGIN = "https://levithas.example";

function fakeEnv(options: { allowed?: boolean; start?: number; broken?: boolean } = {}) {
  const state = { value: options.start ?? 41, keys: [] as string[] };
  const env: Env = {
    ALLOWED_ORIGIN: ORIGIN,
    SIGN_LIMIT: {
      limit: async ({ key }) => {
        state.keys.push(key);
        return { success: options.allowed ?? true };
      },
    },
    DB: {
      prepare: (query) => ({
        first: async <T>() => {
          if (options.broken) throw new Error("database down");
          if (query.startsWith("UPDATE")) state.value += 1;
          return { value: state.value } as T;
        },
      }),
    },
  };
  return { env, state };
}

const sign = (headers: Record<string, string> = { Origin: ORIGIN }) =>
  new Request("https://worker.example/sign", { method: "POST", headers });

describe("worker", () => {
  it("reads the count without changing it", async () => {
    const { env, state } = fakeEnv();
    const response = await handle(new Request("https://worker.example/count"), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ count: 41 });
    expect(state.value).toBe(41);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
  });

  it("increments on sign and returns the new value", async () => {
    const { env, state } = fakeEnv();
    const response = await handle(sign({ Origin: ORIGIN, "CF-Connecting-IP": "203.0.113.9" }), env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ count: 42 });
    expect(state.keys).toEqual(["203.0.113.9"]);
  });

  it("does not count a rate limited signature", async () => {
    const { env, state } = fakeEnv({ allowed: false });
    expect((await handle(sign(), env)).status).toBe(429);
    expect(state.value).toBe(41);
  });

  it("does not count a signature from another or a missing origin", async () => {
    const { env, state } = fakeEnv();
    expect((await handle(sign({ Origin: "https://other.example" }), env)).status).toBe(403);
    expect((await handle(sign({}), env)).status).toBe(403);
    expect(state.value).toBe(41);
    expect(state.keys).toEqual([]);
  });

  it("answers a preflight and refuses everything else", async () => {
    const { env } = fakeEnv();
    const preflight = new Request("https://worker.example/sign", { method: "OPTIONS" });
    expect((await handle(preflight, env)).status).toBe(204);
    expect((await handle(new Request("https://worker.example/other"), env)).status).toBe(404);
    expect((await handle(new Request("https://worker.example/sign"), env)).status).toBe(404);
    const postCount = new Request("https://worker.example/count", { method: "POST" });
    expect((await handle(postCount, env)).status).toBe(404);
  });

  it("returns 500 when the database fails", async () => {
    const { env } = fakeEnv({ broken: true });
    expect((await handle(new Request("https://worker.example/count"), env)).status).toBe(500);
  });
});
