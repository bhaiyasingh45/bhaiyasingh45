import { createHash, timingSafeEqual } from "node:crypto";
import { localArticles } from "../../lib/articles";
import { countKey, counts, errorResponse, json, reactionNames, redis } from "../../lib/engagement";
import { getPosts } from "../../lib/feed";
import { links } from "../../lib/site";
import { ownerViewSummary } from "../../lib/views";

export const runtime = "nodejs";

/** View analytics for the owner. Failures return null so reactions still load (ADR 0021). */
async function viewSummary() {
  try {
    const [summary, posts] = await Promise.all([ownerViewSummary(), getPosts(links.mediumFeed)]);
    const titles = new Map(posts.map((post) => [post.id, { title: post.title, url: post.url }]));
    const pageTitles = new Map(localArticles.map((article) => [article.url, article.title]));
    return {
      total: summary.total,
      visitors: summary.visitors,
      daily: summary.daily,
      pages: summary.pages.map(([path, count]) => ({ path, title: pageTitles.get(path) ?? null, count })),
      opens: summary.opens.map(([id, count]) => ({ id, count, ...(titles.get(id) ?? { title: null, url: null }) })),
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const expected = process.env.ENGAGEMENT_ADMIN_TOKEN;
  if (!expected || expected.length < 32) return json({ error: "Owner access is not configured." }, 503);
  const supplied = request.headers.get("authorization") || "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(digest(supplied), digest(`Bearer ${expected}`))) return json({ error: "Access denied." }, 401);
  try {
    const [articles, views] = await Promise.all([
      Promise.all(localArticles.map(async (article) => {
        const slug = article.url.split("/").pop()!;
        const values = await redis<(string | null)[]>(["HMGET", countKey(slug), ...reactionNames]);
        return { title: article.title, url: article.url, ...counts(values) };
      })),
      viewSummary(),
    ]);
    return json({ articles, views });
  } catch (error) { return errorResponse(error); }
}
