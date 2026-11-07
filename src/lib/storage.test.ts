import { describe, expect, it } from "vitest";
import {
  CORRUPT_KEY,
  STORAGE_KEY,
  addTimeSpent,
  createEmptyStore,
  createStorage,
  migrate,
  migrateV1,
  parseStore,
  type Backend,
  type StoreV1,
} from "./storage";

function memoryBackend(initial: Record<string, string> = {}): Backend & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const NOW = "2026-11-06T10:00:00.000Z";
const clock = () => NOW;

describe("parseStore", () => {
  it("reports empty when nothing is stored", () => {
    expect(parseStore(null)).toEqual({ status: "empty" });
  });

  it("reports corrupt on invalid JSON", () => {
    expect(parseStore("{not json")).toEqual({ status: "corrupt" });
  });

  it("reports corrupt on unknown shape or version", () => {
    expect(parseStore(JSON.stringify({ schemaVersion: 99 }))).toEqual({ status: "corrupt" });
    expect(parseStore("[]")).toEqual({ status: "corrupt" });
  });

  it("accepts a valid current store", () => {
    const store = createEmptyStore(NOW);
    expect(parseStore(JSON.stringify(store))).toEqual({ status: "ok", store });
  });

  it("migrates stored v1 data", () => {
    const result = parseStore(JSON.stringify(v1Store()));
    expect(result.status).toBe("ok");
    if (result.status === "ok") expect(result.store.progress.timeSpentMs).toBe(0);
  });
});

function v1Store(): StoreV1 {
  const { timeSpentMs: _drop, ...progress } = createEmptyStore(NOW).progress;
  void _drop;
  return { ...createEmptyStore(NOW), schemaVersion: 1, progress: { ...progress, courseStep: 2 } };
}

describe("migrate", () => {
  it("returns a current store unchanged", () => {
    const store = createEmptyStore(NOW);
    expect(migrate(store)).toBe(store);
  });

  it("migrates v1 to v2, keeping progress and starting time at zero", () => {
    const old = v1Store();
    const migrated = migrate(old);
    expect(migrated).toEqual(migrateV1(old));
    expect(migrated?.schemaVersion).toBe(2);
    expect(migrated?.progress).toEqual({ ...old.progress, timeSpentMs: 0 });
    expect(migrated?.profile).toEqual(old.profile);
  });

  it("rejects a v2 store without a valid timeSpentMs", () => {
    const store = createEmptyStore(NOW);
    expect(migrate({ ...store, progress: { ...store.progress, timeSpentMs: -5 } })).toBeNull();
    expect(migrate({ ...store, progress: { ...store.progress, timeSpentMs: "1" } })).toBeNull();
  });

  it("rejects a store with a malformed attempt", () => {
    const store = { ...createEmptyStore(NOW), attempts: [{ id: "x" }] };
    expect(migrate(store)).toBeNull();
  });
});

describe("addTimeSpent", () => {
  it("adds whole milliseconds", () => {
    const store = addTimeSpent(addTimeSpent(createEmptyStore(NOW), 1500.4), 500);
    expect(store.progress.timeSpentMs).toBe(2000);
  });

  it("ignores zero, negative and invalid amounts", () => {
    const store = createEmptyStore(NOW);
    expect(addTimeSpent(store, 0)).toBe(store);
    expect(addTimeSpent(store, -100)).toBe(store);
    expect(addTimeSpent(store, Number.NaN)).toBe(store);
  });
});

describe("createStorage", () => {
  it("creates and persists a fresh store on first open", () => {
    const backend = memoryBackend();
    const api = createStorage(backend, clock);
    expect(api.getStore().firstOpenedAt).toBe(NOW);
    expect(api.getStore().profile.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(backend.data.get(STORAGE_KEY)).toBe(JSON.stringify(api.getStore()));
  });

  it("loads an existing store", () => {
    const existing = createEmptyStore("2026-01-01T00:00:00.000Z");
    existing.progress.coldTestDone = true;
    const backend = memoryBackend({ [STORAGE_KEY]: JSON.stringify(existing) });
    expect(createStorage(backend, clock).getStore()).toEqual(existing);
  });

  it("backs up corrupt data and starts fresh without throwing", () => {
    const backend = memoryBackend({ [STORAGE_KEY]: "{broken" });
    const api = createStorage(backend, clock);
    expect(backend.data.get(CORRUPT_KEY)).toBe("{broken");
    expect(api.getStore().attempts).toEqual([]);
  });

  it("persists updates and notifies subscribers", () => {
    const backend = memoryBackend();
    const api = createStorage(backend, clock);
    let calls = 0;
    const unsubscribe = api.subscribe(() => calls++);
    api.update((s) => ({ ...s, progress: { ...s.progress, courseStep: 3 } }));
    expect(api.getStore().progress.courseStep).toBe(3);
    expect(JSON.parse(backend.data.get(STORAGE_KEY) ?? "null").progress.courseStep).toBe(3);
    expect(calls).toBe(1);
    unsubscribe();
    api.update((s) => s);
    expect(calls).toBe(1);
  });

  it("resetAll clears progress and issues a new profile", () => {
    const backend = memoryBackend();
    const api = createStorage(backend, clock);
    const oldId = api.getStore().profile.id;
    api.update((s) => ({ ...s, usedWords: ["apple"] }));
    api.resetAll();
    expect(api.getStore().usedWords).toEqual([]);
    expect(api.getStore().profile.id).not.toBe(oldId);
  });

  it("works in memory when no backend is available", () => {
    const api = createStorage(null, clock);
    api.update((s) => ({ ...s, usedWords: ["apple"] }));
    expect(api.getStore().usedWords).toEqual(["apple"]);
  });

  it("survives a backend that throws", () => {
    const throwing: Backend = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    const api = createStorage(throwing, clock);
    expect(() => api.update((s) => s)).not.toThrow();
    expect(() => api.resetAll()).not.toThrow();
  });
});
