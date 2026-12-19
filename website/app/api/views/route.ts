import { errorResponse, json, limit, readSubmission, RequestError } from "../../lib/engagement";
import { isAutomated, isOpenId, knownOpenIds, normalizePath, readCounts, recordOpen, recordPageView, usesMemoryStore } from "../../lib/views";

export const runtime = "nodejs";

// POST { path } records a page view; POST { open } records an outbound Medium open.
// Both validate the target before touching storage and never count automated clients.
export async function POST(request: Request) {
  try {
    const body = await readSubmission(request);
    const automated = isAutomated(request.headers.get("user-agent"));
    if (body.path !== undefined) {
      const path = normalizePath(body.path);
      if (!path) throw new RequestError("Unknown page.", 404);
      await limit(request, "view-write", 60, 60, !usesMemoryStore());
      if (automated) {
        const counts = await readCounts([path], []);
        return json({ count: counts.pages[path], total: counts.total, visitors: counts.visitors, recorded: false });
      }
      return json({ ...(await recordPageView(request, path)), recorded: true });
    }
    if (body.open !== undefined) {
      if (!isOpenId(body.open) || !(await knownOpenIds()).has(body.open)) throw new RequestError("Unknown post.", 404);
      await limit(request, "view-write", 60, 60, !usesMemoryStore());
      const count = automated ? (await readCounts([], [body.open])).opens[body.open] : await recordOpen(request, body.open);
      return json({ count, recorded: !automated });
    }
    throw new RequestError("Nothing to record.");
  } catch (error) { return errorResponse(error); }
}

// GET ?paths=/a,/b&opens=medium:x returns counts for a validated batch (unknown entries are dropped).
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const list = (name: string) => (params.get(name) || "").split(",").filter(Boolean).slice(0, 40);
    const paths = [...new Set(list("paths").map(normalizePath).filter((p): p is string => !!p))];
    const opens = [...new Set(list("opens").filter(isOpenId))];
    await limit(request, "view-read", 240, 60, !usesMemoryStore());
    const counts = await readCounts(paths, opens);
    // A short shared cache keeps Redis reads low; counts may lag by up to 30 seconds.
    return Response.json(counts, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=120" } });
  } catch (error) { return errorResponse(error); }
}
