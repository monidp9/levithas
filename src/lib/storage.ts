import { uuid } from "./id";

export const STORAGE_KEY = "levithas:v1";
export const CORRUPT_KEY = "levithas:v1:corrupt";
export const SCHEMA_VERSION = 1;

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
};

export type Store = {
  schemaVersion: 1;
  firstOpenedAt: string;
  profile: Profile;
  progress: Progress;
  attempts: Attempt[];
  medal: Medal | null;
  usedWords: string[];
};

export type Backend = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createEmptyStore(now: string): Store {
  return {
    schemaVersion: SCHEMA_VERSION,
    firstOpenedAt: now,
    profile: { id: uuid(), name: null, createdAt: now, updatedAt: now },
    progress: { coldTestDone: false, courseStep: 0, practiceDone: false },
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

function isStoreV1(v: unknown): v is Store {
  if (!isObj(v) || v.schemaVersion !== 1 || !isStr(v.firstOpenedAt)) return false;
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

/**
 * Turns any parsed value into a current Store, or null when it is not recognised.
 * Each future schema version adds one step here (v1 -> v2 -> ...), each with a test.
 */
export function migrate(data: unknown): Store | null {
  if (isStoreV1(data)) return data;
  return null;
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
