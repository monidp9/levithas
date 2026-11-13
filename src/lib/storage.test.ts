import { describe, expect, it } from "vitest";
import {
  CORRUPT_KEY,
  COUNTED_KEY,
  STORAGE_KEY,
  addTimeSpent,
  addWhistleTimeSpent,
  createEmptyStore,
  createStorage,
  keepStorage,
  migrate,
  migrateV1,
  migrateV2,
  migrateV3,
  migrateV4,
  migrateV5,
  parseStore,
  resetSkill,
  setSignerNumber,
  signPact,
  type Backend,
  type StoreV1,
  type StoreV2,
  type StoreV3,
  type StoreV4,
  type StoreV5,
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
    if (result.status === "ok") {
      expect(result.store.progress.timeSpentMs).toBe(0);
      expect(result.store.pact).toBeNull();
    }
  });

  it("migrates stored v2 data", () => {
    const result = parseStore(JSON.stringify(v2Store()));
    expect(result.status).toBe("ok");
    if (result.status === "ok") expect(result.store.schemaVersion).toBe(6);
  });

  it("migrates stored v3 data, keeping a signed Pact", () => {
    const result = parseStore(JSON.stringify(v3SignedStore()));
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.store.schemaVersion).toBe(6);
      expect(result.store.pact).toMatchObject({ id: "pact-1", signedAt: NOW, signerNumber: null });
    }
  });
});

function v5SignedStore(): StoreV5 {
  const s = signPact(createEmptyStore(NOW), NOW);
  const { timeSpentMs: _drop, ...whistles } = { ...s.whistles, courseStep: 2 };
  void _drop;
  return { ...s, schemaVersion: 5, progress: { ...s.progress, timeSpentMs: 7000 }, whistles };
}

function v4SignedStore(): StoreV4 {
  const { whistles: _drop, ...rest } = signPact(createEmptyStore(NOW), NOW);
  void _drop;
  return { ...rest, schemaVersion: 4, progress: { ...rest.progress, courseStep: 3, timeSpentMs: 7000 } };
}

function v3SignedStore(): StoreV3 {
  const pact = { id: "pact-1", signedAt: NOW, createdAt: NOW, updatedAt: NOW };
  return { ...v2Store(), schemaVersion: 3, pact };
}

function v2Store(): StoreV2 {
  const { pact: _drop, whistles: _whistles, ...rest } = createEmptyStore(NOW);
  void _drop;
  void _whistles;
  return { ...rest, schemaVersion: 2, progress: { ...rest.progress, courseStep: 2, timeSpentMs: 5000 } };
}

function v1Store(): StoreV1 {
  const { timeSpentMs: _drop, ...progress } = v2Store().progress;
  void _drop;
  return { ...v2Store(), schemaVersion: 1, progress };
}

describe("migrate", () => {
  it("returns a current store unchanged", () => {
    const store = createEmptyStore(NOW);
    expect(migrate(store)).toBe(store);
  });

  it("migrates v1 to v2, keeping progress and starting time at zero", () => {
    const old = v1Store();
    const next = migrateV1(old);
    expect(next.schemaVersion).toBe(2);
    expect(next.progress).toEqual({ ...old.progress, timeSpentMs: 0 });
    expect(next.profile).toEqual(old.profile);
  });

  it("migrates v2 to v3 with the Pact unsigned, keeping progress and time", () => {
    const old = v2Store();
    const migrated = migrate(old);
    expect(migrated).toEqual(migrateV5(migrateV4(migrateV3(migrateV2(old)))));
    expect(migrateV2(old).schemaVersion).toBe(3);
    expect(migrated?.pact).toBeNull();
    expect(migrated?.progress).toEqual(old.progress);
    expect(migrated?.profile).toEqual(old.profile);
  });

  it("migrates v3 to v4 with no signer number, keeping the Pact and progress", () => {
    const old = v3SignedStore();
    const migrated = migrate(old);
    expect(migrated).toEqual(migrateV5(migrateV4(migrateV3(old))));
    expect(migrateV3(old).schemaVersion).toBe(4);
    expect(migrated?.pact).toEqual({ ...old.pact, signerNumber: null });
    expect(migrated?.progress).toEqual(old.progress);
  });

  it("migrates v4 to v5 with Cheerful Whistles not started, keeping the Pact and Words Master", () => {
    const old = v4SignedStore();
    const migrated = migrate(old);
    expect(migrated).toEqual(migrateV5(migrateV4(old)));
    expect(migrateV4(old).schemaVersion).toBe(5);
    expect(migrateV4(old).whistles).toEqual({ courseStep: 0, attempts: [], medal: null });
    expect(migrated?.pact).toEqual(old.pact);
    expect(migrated?.progress).toEqual(old.progress);
  });

  it("migrates v5 to v6 with no time on Cheerful Whistles yet, keeping its progress", () => {
    const old = v5SignedStore();
    const migrated = migrate(old);
    expect(migrated).toEqual(migrateV5(old));
    expect(migrated?.schemaVersion).toBe(6);
    expect(migrated?.whistles).toEqual({ ...old.whistles, timeSpentMs: 0 });
    expect(migrated?.progress).toEqual(old.progress);
    expect(migrated?.pact).toEqual(old.pact);
  });

  it("rejects a store with malformed Cheerful Whistles", () => {
    const store = createEmptyStore(NOW);
    expect(migrate({ ...store, whistles: null })).toBeNull();
    expect(migrate({ ...store, whistles: { ...store.whistles, courseStep: "1" } })).toBeNull();
    expect(migrate({ ...store, whistles: { ...store.whistles, attempts: [{ id: "x" }] } })).toBeNull();
    expect(migrate({ ...store, whistles: { ...store.whistles, medal: { id: "x" } } })).toBeNull();
    expect(migrate({ ...store, whistles: { ...store.whistles, timeSpentMs: -1 } })).toBeNull();
  });

  it("migrates an unsigned v3 store with the Pact still unsigned", () => {
    expect(migrate({ ...v3SignedStore(), pact: null })?.pact).toBeNull();
  });

  it("migrates v1 all the way to the current version", () => {
    const migrated = migrate(v1Store());
    expect(migrated?.schemaVersion).toBe(6);
    expect(migrated?.pact).toBeNull();
    expect(migrated?.progress.courseStep).toBe(2);
  });

  it("rejects a store without a valid timeSpentMs", () => {
    const store = createEmptyStore(NOW);
    expect(migrate({ ...store, progress: { ...store.progress, timeSpentMs: -5 } })).toBeNull();
    expect(migrate({ ...store, progress: { ...store.progress, timeSpentMs: "1" } })).toBeNull();
  });

  it("rejects a store with a malformed Pact", () => {
    const store = createEmptyStore(NOW);
    expect(migrate({ ...store, pact: { id: "x" } })).toBeNull();
    expect(migrate({ ...store, pact: "signed" })).toBeNull();
    const signed = signPact(store, NOW);
    const pact = signed.pact;
    expect(migrate({ ...signed, pact: { ...pact, signerNumber: 0 } })).toBeNull();
    expect(migrate({ ...signed, pact: { ...pact, signerNumber: "1" } })).toBeNull();
    expect(migrate({ ...signed, pact: { ...pact, signerNumber: undefined } })).toBeNull();
  });

  it("rejects a store with a malformed attempt", () => {
    const store = { ...createEmptyStore(NOW), attempts: [{ id: "x" }] };
    expect(migrate(store)).toBeNull();
  });
});

describe("signPact", () => {
  it("signs with the given date as a full record", () => {
    const { pact } = signPact(createEmptyStore(NOW), NOW);
    expect(pact).toMatchObject({ signedAt: NOW, createdAt: NOW, updatedAt: NOW });
    expect(pact?.id).toBeTruthy();
  });

  it("clears anything stored before it, keeping the profile", () => {
    const old = migrate(v2Store());
    if (!old) throw new Error("v2 store did not migrate");
    const signed = signPact(old, NOW);
    expect(signed.progress).toEqual({ coldTestDone: false, courseStep: 0, practiceDone: false, timeSpentMs: 0 });
    expect(signed.profile).toEqual(old.profile);
  });

  it("keeps the first signature", () => {
    const signed = signPact(createEmptyStore(NOW), NOW);
    expect(signPact(signed, "2027-01-01T00:00:00.000Z")).toBe(signed);
  });

  it("starts with no signer number", () => {
    expect(signPact(createEmptyStore(NOW), NOW).pact?.signerNumber).toBeNull();
  });
});

describe("setSignerNumber", () => {
  const LATER = "2026-11-06T10:00:05.000Z";
  const signed = signPact(createEmptyStore(NOW), NOW);
  const pactId = signed.pact?.id ?? "";

  it("records the number on the same Pact", () => {
    const next = setSignerNumber(signed, pactId, 1421, LATER);
    expect(next.pact).toMatchObject({ id: pactId, signerNumber: 1421, signedAt: NOW, updatedAt: LATER });
  });

  it("ignores a reply for a Pact that is no longer the signed one", () => {
    expect(setSignerNumber(signed, "cut-pact", 1421, LATER)).toBe(signed);
    const unsigned = createEmptyStore(NOW);
    expect(setSignerNumber(unsigned, pactId, 1421, LATER)).toBe(unsigned);
  });

  it("ignores a number that is not a place in the count", () => {
    expect(setSignerNumber(signed, pactId, 0, LATER)).toBe(signed);
    expect(setSignerNumber(signed, pactId, 1.5, LATER)).toBe(signed);
  });

  it("survives a save and reload", () => {
    const backend = memoryBackend();
    const storage = createStorage(backend, clock);
    storage.update((s) => signPact(s, NOW));
    const id = storage.getStore().pact?.id ?? "";
    storage.update((s) => setSignerNumber(s, id, 7, LATER));
    expect(createStorage(backend, clock).getStore().pact?.signerNumber).toBe(7);
  });
});

describe("resetSkill", () => {
  const LATER = "2027-01-01T00:00:00.000Z";

  it("clears progress, time, attempts and used words", () => {
    const store = {
      ...createEmptyStore(NOW),
      usedWords: ["tent"],
      progress: { coldTestDone: true, courseStep: 3, practiceDone: true, timeSpentMs: 5000 },
    };
    const reset = resetSkill(store, LATER);
    expect(reset.progress).toEqual({ coldTestDone: false, courseStep: 0, practiceDone: false, timeSpentMs: 0 });
    expect(reset.usedWords).toEqual([]);
    expect(reset.attempts).toEqual([]);
  });

  it("keeps the Pact, the profile and the first open date", () => {
    const signed = signPact(createEmptyStore(NOW), NOW);
    const reset = resetSkill(signed, LATER);
    expect(reset.pact).toEqual(signed.pact);
    expect(reset.profile).toEqual(signed.profile);
    expect(reset.firstOpenedAt).toBe(NOW);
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

describe("addWhistleTimeSpent", () => {
  it("adds whole milliseconds to Cheerful Whistles only", () => {
    const store = addWhistleTimeSpent(addWhistleTimeSpent(createEmptyStore(NOW), 1500.4), 500);
    expect(store.whistles.timeSpentMs).toBe(2000);
    expect(store.progress.timeSpentMs).toBe(0);
  });

  it("ignores zero, negative and invalid amounts", () => {
    const store = createEmptyStore(NOW);
    expect(addWhistleTimeSpent(store, 0)).toBe(store);
    expect(addWhistleTimeSpent(store, -100)).toBe(store);
    expect(addWhistleTimeSpent(store, Number.NaN)).toBe(store);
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
    api.update((s) => signPact(s, NOW));
    const unsubscribe = api.subscribe(() => calls++);
    api.update((s) => ({ ...s, progress: { ...s.progress, courseStep: 3 } }));
    expect(api.getStore().progress.courseStep).toBe(3);
    expect(JSON.parse(backend.data.get(STORAGE_KEY) ?? "null").progress.courseStep).toBe(3);
    expect(calls).toBe(1);
    unsubscribe();
    api.update((s) => s);
    expect(calls).toBe(1);
  });

  it("drops every write before the Pact is signed", () => {
    const backend = memoryBackend();
    const api = createStorage(backend, clock);
    const before = backend.data.get(STORAGE_KEY);
    let calls = 0;
    api.subscribe(() => calls++);
    api.update((s) => addTimeSpent(s, 5000));
    api.update((s) => ({ ...s, usedWords: ["apple"] }));
    expect(api.getStore().progress.timeSpentMs).toBe(0);
    expect(api.getStore().usedWords).toEqual([]);
    expect(backend.data.get(STORAGE_KEY)).toBe(before);
    expect(calls).toBe(0);
  });

  it("accepts writes once the Pact is signed", () => {
    const api = createStorage(memoryBackend(), clock);
    api.update((s) => signPact(s, NOW));
    api.update((s) => addTimeSpent(s, 5000));
    expect(api.getStore().progress.timeSpentMs).toBe(5000);
  });

  it("resetAll wipes progress, the Medal, the Pact, the backup and the profile", () => {
    const backend = memoryBackend({ [STORAGE_KEY]: "{broken" });
    const api = createStorage(backend, clock);
    const oldId = api.getStore().profile.id;
    const medal = {
      id: "m1",
      name: "A",
      declaration: "B",
      signedAt: NOW,
      baselineScore: 1,
      examAttemptId: "a1",
      lastProvenAt: NOW,
      proofs: [],
      createdAt: NOW,
      updatedAt: NOW,
    };
    api.update((s) => signPact(s, NOW));
    api.update((s) => ({ ...s, medal, usedWords: ["apple"], progress: { ...s.progress, timeSpentMs: 9 } }));
    api.resetAll();
    const store = api.getStore();
    expect(store.pact).toBeNull();
    expect(store.medal).toBeNull();
    expect(store.usedWords).toEqual([]);
    expect(store.progress.timeSpentMs).toBe(0);
    expect(store.profile.id).not.toBe(oldId);
    expect(backend.data.has(CORRUPT_KEY)).toBe(false);
    expect(JSON.parse(backend.data.get(STORAGE_KEY) ?? "null").pact).toBeNull();
  });

  it("works in memory when no backend is available", () => {
    const api = createStorage(null, clock);
    api.update((s) => signPact(s, NOW));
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
    expect(() => api.claimSignature()).not.toThrow();
  });
});

describe("claimSignature", () => {
  it("is true once and then false", () => {
    const api = createStorage(memoryBackend(), clock);
    expect(api.claimSignature()).toBe(true);
    expect(api.claimSignature()).toBe(false);
  });

  it("stays claimed after a reload", () => {
    const backend = memoryBackend();
    createStorage(backend, clock).claimSignature();
    expect(createStorage(backend, clock).claimSignature()).toBe(false);
  });

  it("stays claimed after the Pact is cut, in this session and the next", () => {
    const backend = memoryBackend();
    const api = createStorage(backend, clock);
    api.update((s) => signPact(s, NOW));
    api.claimSignature();
    api.resetAll();
    expect(backend.data.has(COUNTED_KEY)).toBe(true);
    expect(api.claimSignature()).toBe(false);
    expect(createStorage(backend, clock).claimSignature()).toBe(false);
  });

  it("treats a Pact signed before the marker existed as already counted", () => {
    const signed = signPact(createEmptyStore(NOW), NOW);
    const backend = memoryBackend({ [STORAGE_KEY]: JSON.stringify(signed) });
    const api = createStorage(backend, clock);
    expect(backend.data.has(COUNTED_KEY)).toBe(true);
    api.resetAll();
    expect(api.claimSignature()).toBe(false);
  });

  it("keeps the claim in memory when no backend is available", () => {
    const api = createStorage(null, clock);
    expect(api.claimSignature()).toBe(true);
    expect(api.claimSignature()).toBe(false);
  });
});

describe("keepStorage", () => {
  const manager = (persisted: boolean) => {
    const calls = { persist: 0 };
    return {
      calls,
      persisted: () => Promise.resolve(persisted),
      persist: () => {
        calls.persist++;
        return Promise.resolve(true);
      },
    };
  };

  it("asks when the data is not yet kept", async () => {
    const m = manager(false);
    await keepStorage(m);
    expect(m.calls.persist).toBe(1);
  });

  it("does not ask again once the data is kept", async () => {
    const m = manager(true);
    await keepStorage(m);
    expect(m.calls.persist).toBe(0);
  });

  it("does nothing where the browser has no storage manager", async () => {
    await expect(keepStorage(undefined)).resolves.toBeUndefined();
  });

  it("ignores a failure", async () => {
    const failing = {
      persisted: () => Promise.reject(new Error("blocked")),
      persist: () => Promise.resolve(false),
    };
    await expect(keepStorage(failing)).resolves.toBeUndefined();
  });
});
