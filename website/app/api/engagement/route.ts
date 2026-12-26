import { createHash, timingSafeEqual } from "node:crypto";
import { errorResponse, json } from "../../lib/engagement";
import { getPosts } from "../../lib/feed";
import { readReactions } from "../../lib/reactions";
import { links } from "../../lib/site";
import { ownerViewSummary, trackedPages } from "../../lib/views";

export const runtime = "nodejs";

/** View analytics for the owner. Failures return null so reactions still load (ADR 0021). */
async function viewSummary() {
  try {
    const [summary, posts] = await Promise.all([ownerViewSummary(), getPosts(links.mediumFeed)]);
    const titles = new Map(posts.map((post) => [post.id, { title: post.title, url: post.url }]));
    return {
      total: summary.total,
      visitors: summary.visitors,
      daily: summary.daily,
      pages: summary.pages.map(([path, count]) => ({ path, title: trackedPages.get(path) ?? null, count })),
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
    const [pages, views] = await Promise.all([
      Promise.all([...trackedPages].map(async ([path, title]) => ({ path, title, ...(await readReactions(path)) }))),
      viewSummary(),
    ]);
    return json({ pages, views });
  } catch (error) { return errorResponse(error); }
}
