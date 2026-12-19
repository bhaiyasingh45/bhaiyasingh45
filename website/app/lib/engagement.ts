import { createHmac } from "node:crypto";
import { localArticles } from "./articles";

export const reactionNames = ["helpful", "clarify"] as const;
export type Reaction = typeof reactionNames[number];
export const messageKinds = { question: "Question", collaboration: "Collaboration", project: "Project enquiry" } as const;
export type MessageKind = keyof typeof messageKinds;
export const visitorCookie = "bs-reader";
export const visitorMaxAge = 180 * 24 * 60 * 60;

export function findArticle(slug: unknown) {
  return typeof slug === "string" ? localArticles.find((a) => a.url === `/writing/${slug}`) : undefined;
}

export class RequestError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", "Vary": "Cookie" } });
}

export function errorResponse(error: unknown) {
  return error instanceof RequestError
    ? json({ error: error.message }, error.status)
    : json({ error: "This service is temporarily unavailable. Please try again later." }, 503);
}

export async function readSubmission(request: Request): Promise<Record<string, unknown>> {
  // Next can expose an internal hostname in request.url (for example localhost
  // when serving 127.0.0.1). Host identifies the actual HTTP destination; unlike
  // arbitrary forwarded-host headers, browsers cannot override it in fetch.
  const destination = new URL(request.url);
  const host = request.headers.get("host");
  if (host) destination.host = host;
  if (request.headers.get("origin") !== destination.origin) {
    throw new RequestError("Please send this form from this website.", 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new RequestError("Please send a JSON request.", 415);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new RequestError("Please complete the form.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 24_000) {
      await reader.cancel();
      throw new RequestError("Your message is too long.", 413);
    }
    chunks.push(value);
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    return body as Record<string, unknown>;
  } catch { throw new RequestError("Please check the form and try again."); }
}

// Server configuration only: never use NEXT_PUBLIC variables for credentials.
export function redisSettings() {
  // Keep each URL/token pair together. A partially configured explicit pair
  // must fail rather than silently selecting another database's credentials.
  const explicit = !!(process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN);
  const url = explicit ? process.env.UPSTASH_REDIS_REST_URL : process.env.KV_REST_API_URL;
  const token = explicit ? process.env.UPSTASH_REDIS_REST_TOKEN : process.env.KV_REST_API_TOKEN;
  return { url, token, configured: !!(url || token) };
}

export async function redis<T>(command: (string | number)[]): Promise<T> {
  const { url, token } = redisSettings();
  if (!url || !token) throw new RequestError("Reactions are temporarily unavailable. Please try again later.", 503);
  const response = await fetch(url, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(5000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
  });
  if (!response.ok) throw new Error("Storage unavailable");
  const data = await response.json() as { result: T; error?: string };
  if (data.error) throw new Error("Storage command failed");
  return data.result;
}

const rateScript = `
local n = redis.call('INCR', KEYS[1])
if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
return n
`;

// Preserve messaging when Redis is not yet connected. This bounded fallback
// is best effort per function instance, not a global Vercel limit.
const localLimits = new Map<string, { count: number; until: number }>();
export async function limit(request: Request, scope: string, max: number, seconds: number, requireStorage = false) {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const { configured, token } = redisSettings();
  const hash = createHmac("sha256", token || "local-instance-only").update(ip).digest("hex");
  const key = `engagement:limit:${scope}:${hash}`;
  let count: number;
  if (configured || requireStorage) {
    count = await redis<number>(["EVAL", rateScript, 1, key, seconds]);
  } else {
    const now = Date.now();
    for (const [k, v] of localLimits) if (v.until <= now) localLimits.delete(k);
    const previous = localLimits.get(key);
    if (!previous && localLimits.size >= 10_000) throw new RequestError("Messaging is busy. Please try again later.", 429);
    const entry = previous || { count: 0, until: now + seconds * 1000 };
    entry.count += 1;
    localLimits.set(key, entry);
    count = entry.count;
  }
  if (count > max) throw new RequestError("Too many requests. Please try again in a few minutes.", 429);
}

// Atomic updates make retries and switching reactions consistent. Counts are
// lifetime totals; a browser vote expires after 180 days.
export const reactionScript = `
local old = redis.call('GET', KEYS[2])
local new = ARGV[1]
if old ~= new then
  if old then redis.call('HINCRBY', KEYS[1], old, -1) end
  if new ~= '' then
    redis.call('HINCRBY', KEYS[1], new, 1)
    redis.call('SET', KEYS[2], new, 'EX', ARGV[2])
  else redis.call('DEL', KEYS[2]) end
end
return {redis.call('HGET', KEYS[1], 'helpful') or '0', redis.call('HGET', KEYS[1], 'clarify') or '0'}
`;

export function countKey(slug: string) { return `engagement:article:${slug}:counts`; }
export function voteKey(slug: string, visitor: string) { return `engagement:article:${slug}:reader:${visitor}`; }
export function counts(values: (string | null)[]) {
  return { helpful: Number(values[0] || 0), clarify: Number(values[1] || 0) };
}
