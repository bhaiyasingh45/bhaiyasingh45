import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { counts, countKey, errorResponse, findArticle, json, limit, reactionNames, reactionScript, readSubmission, redis, RequestError, visitorCookie, visitorMaxAge, voteKey } from "../../lib/engagement";

export const runtime = "nodejs";

async function visitor() {
  const jar = await cookies();
  const existing = jar.get(visitorCookie)?.value;
  if (existing && /^[a-f0-9-]{36}$/.test(existing)) return existing;
  const id = randomUUID();
  jar.set(visitorCookie, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: visitorMaxAge });
  return id;
}

export async function GET(request: Request) {
  try {
    const slug = new URL(request.url).searchParams.get("article");
    if (!findArticle(slug)) throw new RequestError("Article not found.", 404);
    await limit(request, "reaction-read", 120, 60, true);
    const id = await visitor();
    const [values, selection] = await Promise.all([
      redis<(string | null)[]>(["HMGET", countKey(slug!), ...reactionNames]),
      redis<string | null>(["GET", voteKey(slug!, id)]),
    ]);
    return json({ counts: counts(values), selection });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const body = await readSubmission(request);
    if (!findArticle(body.article)) throw new RequestError("Article not found.", 404);
    if (body.reaction !== null && !reactionNames.includes(body.reaction as typeof reactionNames[number])) {
      throw new RequestError("Please choose a valid reaction.");
    }
    await limit(request, "reaction-write", 30, 60, true);
    const slug = body.article as string;
    const id = await visitor();
    const result = await redis<string[]>(["EVAL", reactionScript, 2, countKey(slug), voteKey(slug, id), body.reaction as string || "", visitorMaxAge]);
    return json({ counts: counts(result), selection: body.reaction });
  } catch (error) { return errorResponse(error); }
}
