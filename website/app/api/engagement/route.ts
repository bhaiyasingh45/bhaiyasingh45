import { createHash, timingSafeEqual } from "node:crypto";
import { localArticles } from "../../lib/articles";
import { countKey, counts, errorResponse, json, reactionNames, redis } from "../../lib/engagement";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const expected = process.env.ENGAGEMENT_ADMIN_TOKEN;
  if (!expected || expected.length < 32) return json({ error: "Owner access is not configured." }, 503);
  const supplied = request.headers.get("authorization") || "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(digest(supplied), digest(`Bearer ${expected}`))) return json({ error: "Access denied." }, 401);
  try {
    const articles = await Promise.all(localArticles.map(async (article) => {
      const slug = article.url.split("/").pop()!;
      const values = await redis<(string | null)[]>(["HMGET", countKey(slug), ...reactionNames]);
      return { title: article.title, url: article.url, ...counts(values) };
    }));
    return json({ articles });
  } catch (error) { return errorResponse(error); }
}
