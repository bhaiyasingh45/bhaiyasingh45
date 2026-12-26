import { redis, usesMemoryStore, visitorMaxAge } from "./engagement";

// One reaction per browser and page (ADR 0030). A like is stored under its first name, "helpful",
// and articles keep their first keys, so every vote saved before 2026-12-26 still counts.
const stored = { like: "helpful", clarify: "clarify" } as const;
export type Reaction = keyof typeof stored;
export type Reactions = { like: number; clarify: number };

const article = /^\/writing\/([^/]+)$/;
export const isArticle = (path: string) => article.test(path);
/** Every page can be liked; only an article can be marked as needing clarification. */
export const accepts = (path: string, reaction: unknown): reaction is Reaction =>
  reaction === "like" || (reaction === "clarify" && isArticle(path));

export function reactionKeys(path: string, visitor = "") {
  const slug = article.exec(path)?.[1];
  const base = slug ? `engagement:article:${slug}` : `engagement:page:${path}`;
  return { counts: `${base}:counts`, vote: `${base}:reader:${visitor}` };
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

const totals = (values: (string | null)[]): Reactions => ({ like: Number(values[0] || 0), clarify: Number(values[1] || 0) });

// Votes in `next dev` without Redis, so that the button can be reviewed locally.
const memory: Map<string, Map<string, Reaction>> = ((globalThis as { __bsReactions?: Map<string, Map<string, Reaction>> }).__bsReactions ??= new Map());
function memoryTotals(path: string): Reactions {
  const votes = [...(memory.get(path)?.values() ?? [])];
  return { like: votes.filter((v) => v === "like").length, clarify: votes.filter((v) => v === "clarify").length };
}

export async function readReactions(path: string): Promise<Reactions> {
  if (usesMemoryStore()) return memoryTotals(path);
  return totals(await redis<(string | null)[]>(["HMGET", reactionKeys(path).counts, stored.like, stored.clarify]));
}

export async function readSelection(path: string, visitor: string): Promise<Reaction | null> {
  if (usesMemoryStore()) return memory.get(path)?.get(visitor) ?? null;
  const value = await redis<string | null>(["GET", reactionKeys(path, visitor).vote]);
  return value === stored.like ? "like" : value === stored.clarify ? "clarify" : null;
}

export async function saveReaction(path: string, visitor: string, reaction: Reaction | null): Promise<Reactions> {
  if (usesMemoryStore()) {
    const votes = memory.get(path) ?? new Map<string, Reaction>();
    memory.set(path, votes);
    if (reaction) votes.set(visitor, reaction); else votes.delete(visitor);
    return memoryTotals(path);
  }
  const keys = reactionKeys(path, visitor);
  return totals(await redis<string[]>(["EVAL", reactionScript, 2, keys.counts, keys.vote, reaction ? stored[reaction] : "", visitorMaxAge]));
}
