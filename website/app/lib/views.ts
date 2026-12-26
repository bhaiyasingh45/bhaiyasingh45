import { createHash, createHmac } from "node:crypto";
import { localArticles } from "./articles";
import { redis, redisSettings, usesMemoryStore } from "./engagement";
import { getPosts } from "./feed";
import { industries, industryPath } from "./next-shift";
import { links, navigation } from "./site";

// Anonymous view counters (ADR 0021). No cookies are set and raw IP addresses are never
// stored: a keyed hash of IP + user agent only de-duplicates repeat views for 30 minutes and
// feeds an approximate unique-visitor HyperLogLog.
export const viewKeys = {
  pages: "views:pages",
  opens: "views:opens",
  total: "views:total",
  daily: "views:daily",
  visitors: "views:visitors",
} as const;

export const dedupeSeconds = 30 * 60;

/** Every page that is counted and can be liked, with the title the owner dashboard shows. */
export const trackedPages: ReadonlyMap<string, string> = new Map<string, string>([
  ...navigation.map((item): [string, string] => [item.href, item.label]),
  ...industries.map((item): [string, string] => [industryPath(item.slug), `Next Shift: ${item.name}`]),
  ...localArticles.map((a): [string, string] => [a.url, a.title]),
]);

export function normalizePath(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 200) return null;
  const path = value.length > 1 ? value.replace(/\/+$/, "") : value;
  return trackedPages.has(path) ? path : null;
}

const OPEN_ID = /^medium:[0-9a-f]{6,20}$/;
export const isOpenId = (value: unknown): value is string => typeof value === "string" && OPEN_ID.test(value);

const AUTOMATED = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python-requests|httpclient|axios|node-fetch|go-http/i;
/** Crawlers, link previews, monitors and headless browsers are answered but never counted. */
export const isAutomated = (userAgent: string | null) => !userAgent || AUTOMATED.test(userAgent);

/** Medium posts in the current feed are the only accepted outbound "open" targets. */
export async function knownOpenIds(): Promise<Set<string>> {
  return new Set((await getPosts(links.mediumFeed)).map((post) => post.id));
}

function visitorHash(request: Request) {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const agent = request.headers.get("user-agent") || "";
  return createHmac("sha256", redisSettings().token || "local-development-only").update(`${ip}\n${agent}`).digest("hex").slice(0, 32);
}
const digest = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 16);
const utcDay = (offsetDays = 0) => new Date(Date.now() - offsetDays * 86_400_000).toISOString().slice(0, 10);
const seenKey = (request: Request, target: string) => `views:seen:${visitorHash(request)}:${digest(target)}`;

// KEYS: seen, pages, total, daily, visitors. ARGV: path, ttl, day, visitor.
export const pageViewScript = `
if redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[2]) then
  redis.call('HINCRBY', KEYS[2], ARGV[1], 1)
  redis.call('INCR', KEYS[3])
  redis.call('HINCRBY', KEYS[4], ARGV[3], 1)
  redis.call('PFADD', KEYS[5], ARGV[4])
end
return {redis.call('HGET', KEYS[2], ARGV[1]) or '0', redis.call('GET', KEYS[3]) or '0', redis.call('PFCOUNT', KEYS[5])}
`;

// KEYS: seen, opens. ARGV: id, ttl.
export const openScript = `
if redis.call('SET', KEYS[1], '1', 'NX', 'EX', ARGV[2]) then
  redis.call('HINCRBY', KEYS[2], ARGV[1], 1)
end
return redis.call('HGET', KEYS[2], ARGV[1]) or '0'
`;

// KEYS: pages, opens, total, visitors. ARGV: path count, paths..., open ids...
export const readScript = `
local n = tonumber(ARGV[1])
local pages, opens = {}, {}
for i = 2, n + 1 do pages[#pages + 1] = redis.call('HGET', KEYS[1], ARGV[i]) or '0' end
for i = n + 2, #ARGV do opens[#opens + 1] = redis.call('HGET', KEYS[2], ARGV[i]) or '0' end
return {pages, opens, redis.call('GET', KEYS[3]) or '0', redis.call('PFCOUNT', KEYS[4])}
`;

export type ViewCounts = { pages: Record<string, number>; opens: Record<string, number>; total: number; visitors: number };

type MemoryStore = { seen: Map<string, number>; pages: Map<string, number>; opens: Map<string, number>; daily: Map<string, number>; visitors: Set<string>; total: number };
const memory: MemoryStore = ((globalThis as { __bsViews?: MemoryStore }).__bsViews ??= {
  seen: new Map(), pages: new Map(), opens: new Map(), daily: new Map(), visitors: new Set(), total: 0,
});
function firstSighting(key: string) {
  const now = Date.now();
  for (const [k, until] of memory.seen) if (until <= now) memory.seen.delete(k);
  if (memory.seen.has(key)) return false;
  memory.seen.set(key, now + dedupeSeconds * 1000);
  return true;
}

export async function recordPageView(request: Request, path: string) {
  const key = seenKey(request, path);
  if (usesMemoryStore()) {
    if (firstSighting(key)) {
      memory.pages.set(path, (memory.pages.get(path) || 0) + 1);
      memory.daily.set(utcDay(), (memory.daily.get(utcDay()) || 0) + 1);
      memory.visitors.add(visitorHash(request));
      memory.total += 1;
    }
    return { count: memory.pages.get(path) || 0, total: memory.total, visitors: memory.visitors.size };
  }
  const [count, total, visitors] = await redis<(string | number)[]>([
    "EVAL", pageViewScript, 5, key, viewKeys.pages, viewKeys.total, viewKeys.daily, viewKeys.visitors,
    path, dedupeSeconds, utcDay(), visitorHash(request),
  ]);
  return { count: Number(count), total: Number(total), visitors: Number(visitors) };
}

export async function recordOpen(request: Request, id: string) {
  const key = seenKey(request, id);
  if (usesMemoryStore()) {
    if (firstSighting(key)) memory.opens.set(id, (memory.opens.get(id) || 0) + 1);
    return memory.opens.get(id) || 0;
  }
  return Number(await redis<string>(["EVAL", openScript, 2, key, viewKeys.opens, id, dedupeSeconds]));
}

export async function readCounts(paths: string[], opens: string[]): Promise<ViewCounts> {
  if (usesMemoryStore()) {
    return {
      pages: Object.fromEntries(paths.map((p) => [p, memory.pages.get(p) || 0])),
      opens: Object.fromEntries(opens.map((id) => [id, memory.opens.get(id) || 0])),
      total: memory.total,
      visitors: memory.visitors.size,
    };
  }
  const [pageValues, openValues, total, visitors] = await redis<[string[], string[], string, number]>([
    "EVAL", readScript, 4, viewKeys.pages, viewKeys.opens, viewKeys.total, viewKeys.visitors, paths.length, ...paths, ...opens,
  ]);
  return {
    pages: Object.fromEntries(paths.map((p, i) => [p, Number(pageValues[i] || 0)])),
    opens: Object.fromEntries(opens.map((id, i) => [id, Number(openValues[i] || 0)])),
    total: Number(total),
    visitors: Number(visitors),
  };
}

const pairs = (flat: string[] | null) => {
  const out: [string, number][] = [];
  for (let i = 0; flat && i < flat.length; i += 2) out.push([flat[i], Number(flat[i + 1])]);
  return out.sort((a, b) => b[1] - a[1]);
};

/** Owner-only totals for /engagement: lifetime counters plus the last `days` UTC days. */
export async function ownerViewSummary(days = 30) {
  const dayList = Array.from({ length: days }, (_, i) => utcDay(days - 1 - i));
  if (usesMemoryStore()) {
    return {
      total: memory.total,
      visitors: memory.visitors.size,
      pages: [...memory.pages].sort((a, b) => b[1] - a[1]),
      opens: [...memory.opens].sort((a, b) => b[1] - a[1]),
      daily: dayList.map((day) => [day, memory.daily.get(day) || 0] as [string, number]),
    };
  }
  const [pages, opens, total, visitors, daily] = await Promise.all([
    redis<string[]>(["HGETALL", viewKeys.pages]),
    redis<string[]>(["HGETALL", viewKeys.opens]),
    redis<string | null>(["GET", viewKeys.total]),
    redis<number>(["PFCOUNT", viewKeys.visitors]),
    redis<(string | null)[]>(["HMGET", viewKeys.daily, ...dayList]),
  ]);
  return {
    total: Number(total || 0),
    visitors: Number(visitors || 0),
    pages: pairs(pages),
    opens: pairs(opens),
    daily: dayList.map((day, i) => [day, Number(daily[i] || 0)] as [string, number]),
  };
}
