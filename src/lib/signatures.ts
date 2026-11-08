import { SIGNATURES_TIMEOUT_MS, SIGNATURES_URL } from "../config";

export type Signatures = {
  /** Counts this signature once. Resolves to its number, or null if it was not counted. */
  record: () => Promise<number | null>;
  /** The latest known count, or null when it cannot be had. */
  getCount: () => Promise<number | null>;
};

function parseCount(data: unknown): number | null {
  if (typeof data !== "object" || data === null || !("count" in data)) return null;
  const { count } = data;
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : null;
}

/** The count is a nicety: every failure here resolves to null and nothing throws. */
export function createSignatures(url: string, request: typeof fetch, timeoutMs: number): Signatures {
  let recorded: Promise<number | null> | null = null;

  const call = async (path: string, init: RequestInit): Promise<number | null> => {
    if (!url) return null;
    try {
      const response = await request(`${url}${path}`, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
      return response.ok ? parseCount(await response.json()) : null;
    } catch {
      return null;
    }
  };

  const read = () => call("/count", { method: "GET" });

  return {
    record: () => {
      recorded = call("/sign", { method: "POST", keepalive: true });
      return recorded;
    },
    // A new signer waits for their own POST, so the count they see includes them.
    getCount: async () => (recorded ? ((await recorded) ?? read()) : read()),
  };
}

export const signatures = createSignatures(
  SIGNATURES_URL,
  (input, init) => fetch(input, init),
  SIGNATURES_TIMEOUT_MS,
);
