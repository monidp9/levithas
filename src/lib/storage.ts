import { uuid } from "./id";

export const STORAGE_KEY = "levithas:v1";
export const CORRUPT_KEY = "levithas:v1:corrupt";
export const SCHEMA_VERSION = 2;

export type AttemptKind = "cold" | "practice" | "exam" | "reexam";

export type Attempt = {
  id: string;
  kind: AttemptKind;
  words: string[];
  memorizeSeconds: number;
  forward: string[] | null;
  reverse: string[] | null;
  forwardScore: number | null;
  reverseScore: number | null;
  coldScore: number | null;
  passed: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export type Proof = { at: string; attemptId: string };

export type Medal = {
  id: string;
  name: string;
  declaration: string;
  signedAt: string;
  baselineScore: number;
  examAttemptId: string;
  lastProvenAt: string;
  proofs: Proof[];
  createdAt: string;
  updatedAt: string;
};

export type Profile = {
  id: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Progress = {
  coldTestDone: boolean;
  courseStep: number;
  practiceDone: boolean;
  /** Time spent with a Words Master screen open and visible. Added in schema v2. */
  timeSpentMs: number;
};

export type Store = {
  schemaVersion: 2;
  firstOpenedAt: string;
  profile: Profile;
  progress: Progress;
  attempts: Attempt[];
  medal: Medal | null;
  usedWords: string[];
};

/** The v1 shape: no timeSpentMs. Kept only so old data can be migrated. */
export type StoreV1 = Omit<Store, "schemaVersion" | "progress"> & {
  schemaVersion: 1;
  progress: Omit<Progress, "timeSpentMs">;
};

export type Backend = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createEmptyStore(now: string): Store {
  return {
    schemaVersion: SCHEMA_VERSION,
    firstOpenedAt: now,
    profile: { id: uuid(), name: null, createdAt: now, updatedAt: now },
    progress: { coldTestDone: false, courseStep: 0, practiceDone: false, timeSpentMs: 0 },
    attempts: [],
    medal: null,
    usedWords: [],
  };
}

// ---- validation ----

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);
const orNull =
  <T>(guard: (v: unknown) => v is T) =>
  (v: unknown): v is T | null =>
    v === null || guard(v);

const ATTEMPT_KINDS: readonly string[] = ["cold", "practice", "exam", "reexam"];

function isRecord(v: Obj): boolean {
  return isStr(v.id) && isStr(v.createdAt) && isStr(v.updatedAt);
}

function isAttempt(v: unknown): v is Attempt {
  return (
    isObj(v) &&
    isRecord(v) &&
    isStr(v.kind) &&
    ATTEMPT_KINDS.includes(v.kind) &&
    isStrArr(v.words) &&
    isNum(v.memorizeSeconds) &&
    orNull(isStrArr)(v.forward) &&
    orNull(isStrArr)(v.reverse) &&
    orNull(isNum)(v.forwardScore) &&
    orNull(isNum)(v.reverseScore) &&
    orNull(isNum)(v.coldScore) &&
    orNull(isBool)(v.passed)
  );
}

function isProof(v: unknown): v is Proof {
  return isObj(v) && isStr(v.at) && isStr(v.attemptId);
}

function isMedal(v: unknown): v is Medal {
  return (
    isObj(v) &&
    isRecord(v) &&
    isStr(v.name) &&
    isStr(v.declaration) &&
    isStr(v.signedAt) &&
    isNum(v.baselineScore) &&
    isStr(v.examAttemptId) &&
    isStr(v.lastProvenAt) &&
    Array.isArray(v.proofs) &&
    v.proofs.every(isProof)
  );
}

/** Checks everything both versions share; the caller checks what differs. */
function isStoreOfVersion(v: unknown, version: number): v is Obj & { progress: Obj } {
  if (!isObj(v) || v.schemaVersion !== version || !isStr(v.firstOpenedAt)) return false;
  const { profile, progress } = v;
  return (
    isObj(profile) &&
    isRecord(profile) &&
    orNull(isStr)(profile.name) &&
    isObj(progress) &&
    isBool(progress.coldTestDone) &&
    isNum(progress.courseStep) &&
    isBool(progress.practiceDone) &&
    Array.isArray(v.attempts) &&
    v.attempts.every(isAttempt) &&
    orNull(isMedal)(v.medal) &&
    isStrArr(v.usedWords)
  );
}

function isStoreV1(v: unknown): v is StoreV1 {
  return isStoreOfVersion(v, 1);
}

function isStoreV2(v: unknown): v is Store {
  return isStoreOfVersion(v, 2) && isNum(v.progress.timeSpentMs) && v.progress.timeSpentMs >= 0;
}

/** v1 -> v2: adds timeSpentMs, starting from zero. */
export function migrateV1(store: StoreV1): Store {
  return { ...store, schemaVersion: 2, progress: { ...store.progress, timeSpentMs: 0 } };
}

/**
 * Turns any parsed value into a current Store, or null when it is not recognised.
 * Each schema version adds one step here (v1 -> v2 -> ...), each with a test.
 */
export function migrate(data: unknown): Store | null {
  if (isStoreV2(data)) return data;
  if (isStoreV1(data)) return migrateV1(data);
  return null;
}

/** Adds time spent on Words Master. Ignores non-positive amounts. */
export function addTimeSpent(store: Store, ms: number): Store {
  if (!(ms > 0)) return store;
  const progress = { ...store.progress, timeSpentMs: store.progress.timeSpentMs + Math.round(ms) };
  return { ...store, progress };
}

/** Result of reading the raw stored string. */
export type ParseResult =
  | { status: "empty" }
  | { status: "ok"; store: Store }
  | { status: "corrupt" };

export function parseStore(raw: string | null): ParseResult {
  if (raw === null) return { status: "empty" };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { status: "corrupt" };
  }
  const store = migrate(data);
  return store ? { status: "ok", store } : { status: "corrupt" };
}

// ---- store instance ----

export type StoreApi = {
  getStore: () => Store;
  update: (fn: (store: Store) => Store) => void;
  subscribe: (listener: () => void) => () => void;
  resetAll: () => void;
};

function safe<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

export function createStorage(
  backend: Backend | null,
  now: () => string = () => new Date().toISOString(),
): StoreApi {
  const listeners = new Set<() => void>();

  const write = (store: Store) => {
    safe(() => backend?.setItem(STORAGE_KEY, JSON.stringify(store)));
  };

  const load = (): Store => {
    const raw = backend ? safe(() => backend.getItem(STORAGE_KEY)) : null;
    const result = parseStore(raw);
    if (result.status === "ok") return result.store;
    if (result.status === "corrupt" && raw !== null) {
      safe(() => backend?.setItem(CORRUPT_KEY, raw));
    }
    const fresh = createEmptyStore(now());
    write(fresh);
    return fresh;
  };

  let current = load();

  const set = (next: Store) => {
    current = next;
    write(next);
    listeners.forEach((l) => l());
  };

  return {
    getStore: () => current,
    update: (fn) => set(fn(current)),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    resetAll: () => {
      safe(() => backend?.removeItem(STORAGE_KEY));
      set(createEmptyStore(now()));
    },
  };
}

// localStorage can throw on access (blocked site data); fall back to memory only.
const browserBackend: Backend | null =
  typeof window === "undefined" ? null : safe(() => window.localStorage);

export const storage = createStorage(browserBackend);
