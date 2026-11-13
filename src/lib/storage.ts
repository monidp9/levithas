import { uuid } from "./id";

export const STORAGE_KEY = "levithas:v1";
export const CORRUPT_KEY = "levithas:v1:corrupt";
/** Set once this browser has been added to the global count. It holds no progress and outlives a cut Pact. */
export const COUNTED_KEY = "levithas:v1:counted";
export const SCHEMA_VERSION = 6;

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

/** The word the student gives after JOIN. Added in schema v3. */
export type Pact = {
  id: string;
  signedAt: string;
  /** This student's place among all signatures, once the count has replied. Added in schema v4. */
  signerNumber: number | null;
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

/** One try at the Cheerful Whistles Exam: stored as failed when it starts, passed only by finishWhistleExam. */
export type WhistleAttempt = {
  id: string;
  kind: "exam";
  passed: boolean;
  /** The longest clear whistle held above the line, once the try has ended. */
  holdMs: number | null;
  createdAt: string;
  updatedAt: string;
};

export type WhistleMedal = {
  id: string;
  name: string;
  examAttemptId: string;
  earnedAt: string;
  createdAt: string;
  updatedAt: string;
};

/** Cheerful Whistles progress. Added in schema v5. */
export type Whistles = {
  courseStep: number;
  attempts: WhistleAttempt[];
  medal: WhistleMedal | null;
  /** Time spent with a Cheerful Whistles screen open and visible. Added in schema v6. */
  timeSpentMs: number;
};

export type Store = {
  schemaVersion: 6;
  firstOpenedAt: string;
  profile: Profile;
  progress: Progress;
  attempts: Attempt[];
  medal: Medal | null;
  usedWords: string[];
  pact: Pact | null;
  whistles: Whistles;
};

/** The v5 shape: no time on Cheerful Whistles. Kept only so old data can be migrated. */
export type StoreV5 = Omit<Store, "schemaVersion" | "whistles"> & {
  schemaVersion: 5;
  whistles: Omit<Whistles, "timeSpentMs">;
};

/** The v4 shape: no Cheerful Whistles. Kept only so old data can be migrated. */
export type StoreV4 = Omit<StoreV5, "schemaVersion" | "whistles"> & { schemaVersion: 4 };

/** The v3 shape: a Pact with no signer number. Kept only so old data can be migrated. */
export type StoreV3 = Omit<StoreV4, "schemaVersion" | "pact"> & {
  schemaVersion: 3;
  pact: Omit<Pact, "signerNumber"> | null;
};

/** The v2 shape: no Pact. Kept only so old data can be migrated. */
export type StoreV2 = Omit<StoreV3, "schemaVersion" | "pact"> & { schemaVersion: 2 };

/** The v1 shape: no timeSpentMs. Kept only so old data can be migrated. */
export type StoreV1 = Omit<StoreV2, "schemaVersion" | "progress"> & {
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
    pact: null,
    whistles: createEmptyWhistles(),
  };
}

export function createEmptyWhistles(): Whistles {
  return { courseStep: 0, attempts: [], medal: null, timeSpentMs: 0 };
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

function isWhistleAttempt(v: unknown): v is WhistleAttempt {
  return (
    isObj(v) &&
    isRecord(v) &&
    v.kind === "exam" &&
    isBool(v.passed) &&
    orNull(isNum)(v.holdMs)
  );
}

function isWhistleMedal(v: unknown): v is WhistleMedal {
  return isObj(v) && isRecord(v) && isStr(v.name) && isStr(v.examAttemptId) && isStr(v.earnedAt);
}

function isWhistles(v: unknown): v is Whistles {
  return isWhistlesV5(v) && hasValidTime(v as Obj);
}

function isWhistlesV5(v: unknown): v is Omit<Whistles, "timeSpentMs"> {
  return (
    isObj(v) &&
    isNum(v.courseStep) &&
    Array.isArray(v.attempts) &&
    v.attempts.every(isWhistleAttempt) &&
    orNull(isWhistleMedal)(v.medal)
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

/** Checks everything all versions share; the caller checks what differs. */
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

function isPactV3(v: unknown): v is Omit<Pact, "signerNumber"> {
  return isObj(v) && isRecord(v) && isStr(v.signedAt);
}

const isSignerNumber = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) > 0;

function isPact(v: unknown): v is Pact {
  return isPactV3(v) && orNull(isSignerNumber)((v as Obj).signerNumber);
}

function isStoreV1(v: unknown): v is StoreV1 {
  return isStoreOfVersion(v, 1);
}

const hasValidTime = (progress: Obj) => isNum(progress.timeSpentMs) && progress.timeSpentMs >= 0;

function isStoreV2(v: unknown): v is StoreV2 {
  return isStoreOfVersion(v, 2) && hasValidTime(v.progress);
}

function isStoreV3(v: unknown): v is StoreV3 {
  return isStoreOfVersion(v, 3) && hasValidTime(v.progress) && orNull(isPactV3)(v.pact);
}

function isStoreV4(v: unknown): v is StoreV4 {
  return isStoreOfVersion(v, 4) && hasValidTime(v.progress) && orNull(isPact)(v.pact);
}

function isStoreV5(v: unknown): v is StoreV5 {
  return isStoreOfVersion(v, 5) && hasValidTime(v.progress) && orNull(isPact)(v.pact) && isWhistlesV5(v.whistles);
}

function isStoreV6(v: unknown): v is Store {
  return isStoreOfVersion(v, 6) && hasValidTime(v.progress) && orNull(isPact)(v.pact) && isWhistles(v.whistles);
}

/** v1 -> v2: adds timeSpentMs, starting from zero. */
export function migrateV1(store: StoreV1): StoreV2 {
  return { ...store, schemaVersion: 2, progress: { ...store.progress, timeSpentMs: 0 } };
}

/** v2 -> v3: adds the Pact, unsigned, so existing students are asked for their word once. */
export function migrateV2(store: StoreV2): StoreV3 {
  return { ...store, schemaVersion: 3, pact: null };
}

/** v3 -> v4: a Pact signed before the count existed has no signer number. */
export function migrateV3(store: StoreV3): StoreV4 {
  const pact = store.pact ? { ...store.pact, signerNumber: null } : null;
  return { ...store, schemaVersion: 4, pact };
}

/** v4 -> v5: adds Cheerful Whistles, not yet started. */
export function migrateV4(store: StoreV4): StoreV5 {
  return { ...store, schemaVersion: 5, whistles: { courseStep: 0, attempts: [], medal: null } };
}

/** v5 -> v6: adds the time on Cheerful Whistles, starting from zero. */
export function migrateV5(store: StoreV5): Store {
  return { ...store, schemaVersion: 6, whistles: { ...store.whistles, timeSpentMs: 0 } };
}

/**
 * Turns any parsed value into a current Store, or null when it is not recognised.
 * Each schema version adds one step here (v1 -> v2 -> ...), each with a test.
 */
export function migrate(data: unknown): Store | null {
  if (isStoreV6(data)) return data;
  if (isStoreV5(data)) return migrateV5(data);
  if (isStoreV4(data)) return migrateV5(migrateV4(data));
  if (isStoreV3(data)) return migrateV5(migrateV4(migrateV3(data)));
  if (isStoreV2(data)) return migrateV5(migrateV4(migrateV3(migrateV2(data))));
  if (isStoreV1(data)) return migrateV5(migrateV4(migrateV3(migrateV2(migrateV1(data)))));
  return null;
}

/** Adds time spent on Words Master. Ignores non-positive amounts. */
export function addTimeSpent(store: Store, ms: number): Store {
  if (!(ms > 0)) return store;
  const progress = { ...store.progress, timeSpentMs: store.progress.timeSpentMs + Math.round(ms) };
  return { ...store, progress };
}

/** Adds time spent on Cheerful Whistles. Ignores non-positive amounts. */
export function addWhistleTimeSpent(store: Store, ms: number): Store {
  if (!(ms > 0)) return store;
  const whistles = { ...store.whistles, timeSpentMs: store.whistles.timeSpentMs + Math.round(ms) };
  return { ...store, whistles };
}

/** Clears all skill progress, Words Master's time included. The student and their Pact stay. */
export function resetSkill(store: Store, now: string): Store {
  const { firstOpenedAt, profile, pact } = store;
  return { ...createEmptyStore(now), firstOpenedAt, profile, pact };
}

/**
 * Signs the Pact. Progress starts here, so anything stored from before it is cleared.
 * A signed Pact keeps its first date.
 */
export function signPact(store: Store, now: string): Store {
  if (store.pact) return store;
  const pact = { id: uuid(), signedAt: now, signerNumber: null, createdAt: now, updatedAt: now };
  return { ...resetSkill(store, now), pact };
}

/** Records the student's number on the Pact it belongs to; a reply for a Pact since cut changes nothing. */
export function setSignerNumber(store: Store, pactId: string, signerNumber: number, now: string): Store {
  if (store.pact?.id !== pactId || !isSignerNumber(signerNumber)) return store;
  return { ...store, pact: { ...store.pact, signerNumber, updatedAt: now } };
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
  /** Wipes every local record, the Pact and any corrupt-data backup included. Only the counted marker stays. */
  resetAll: () => void;
  /** True the first time this browser may add to the global count, and never again. */
  claimSignature: () => boolean;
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

  const markCounted = () => {
    safe(() => backend?.setItem(COUNTED_KEY, "1"));
  };

  // A Pact signed before the marker existed has already been counted.
  let counted = current.pact !== null || (backend ? safe(() => backend.getItem(COUNTED_KEY)) : null) !== null;
  if (counted) markCounted();

  const set = (next: Store) => {
    current = next;
    write(next);
    listeners.forEach((l) => l());
  };

  return {
    getStore: () => current,
    // No progress exists before the Pact: a write that leaves it unsigned is dropped.
    update: (fn) => {
      const next = fn(current);
      if (next.pact) set(next);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    resetAll: () => {
      safe(() => backend?.removeItem(STORAGE_KEY));
      safe(() => backend?.removeItem(CORRUPT_KEY));
      set(createEmptyStore(now()));
    },
    // Claimed before the request is sent, so a lost reply can never count this browser twice.
    claimSignature: () => {
      if (counted) return false;
      counted = true;
      markCounted();
      return true;
    },
  };
}

export type PersistenceManager = Pick<StorageManager, "persisted" | "persist">;

/** Asks the browser not to delete this site's data on its own. Browsers may refuse, and any failure is ignored. */
export async function keepStorage(
  manager: PersistenceManager | undefined = typeof navigator === "undefined" ? undefined : navigator.storage,
): Promise<void> {
  try {
    if (manager && !(await manager.persisted())) await manager.persist();
  } catch {
    // The request is only a nicety: everything works without it.
  }
}

// localStorage can throw on access (blocked site data); fall back to memory only.
const browserBackend: Backend | null =
  typeof window === "undefined" ? null : safe(() => window.localStorage);

export const storage = createStorage(browserBackend);
