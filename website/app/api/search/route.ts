import { getPosts, getVideos } from "../../lib/feed";
import { links } from "../../lib/site";

// Feed-backed entries for the command palette. Static pages, projects, credentials,
// experiments and native articles ship with the palette itself.
export async function GET() {
  const [videos, posts] = await Promise.all([getVideos(links.youtubeChannelId), getPosts(links.mediumFeed)]);
  const items = [...videos, ...posts].map(({ id, kind, title, url, category, date, isShort }) => ({ id, kind, title, url, category, date, isShort: !!isShort }));
  return Response.json({ items }, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" } });
}
