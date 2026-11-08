/** The only server-side code in Levithas: one public number, the Pact signatures ever made. */

type Database = {
  prepare: (query: string) => { first: <T>() => Promise<T | null> };
};

type RateLimiter = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
};

export type Env = {
  DB: Database;
  SIGN_LIMIT: RateLimiter;
  ALLOWED_ORIGIN: string;
};

const READ = "SELECT value FROM counter WHERE id = 1";
const INCREMENT = "UPDATE counter SET value = value + 1 WHERE id = 1 RETURNING value";

function reply(env: Env, status: number, count?: number): Response {
  return new Response(count === undefined ? null : JSON.stringify({ count }), {
    status,
    headers: {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Cache-Control": "no-store",
      ...(count === undefined ? {} : { "Content-Type": "application/json" }),
    },
  });
}

async function respondWithValue(env: Env, query: string): Promise<Response> {
  const row = await env.DB.prepare(query).first<{ value: number }>();
  return row ? reply(env, 200, row.value) : reply(env, 500);
}

async function route(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);
  if (request.method === "OPTIONS") return reply(env, 204);
  if (pathname === "/count" && request.method === "GET") return respondWithValue(env, READ);
  if (pathname !== "/sign" || request.method !== "POST") return reply(env, 404);

  if (request.headers.get("Origin") !== env.ALLOWED_ORIGIN) return reply(env, 403);
  // The address is used for this check only. It is never stored by this code.
  const key = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const { success } = await env.SIGN_LIMIT.limit({ key });
  return success ? respondWithValue(env, INCREMENT) : reply(env, 429);
}

export async function handle(request: Request, env: Env): Promise<Response> {
  try {
    return await route(request, env);
  } catch {
    return reply(env, 500);
  }
}

export default { fetch: handle };
