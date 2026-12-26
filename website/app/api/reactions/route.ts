import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { errorResponse, json, limit, readSubmission, RequestError, usesMemoryStore, visitorCookie, visitorMaxAge } from "../../lib/engagement";
import { accepts, readReactions, readSelection, saveReaction } from "../../lib/reactions";
import { normalizePath } from "../../lib/views";

export const runtime = "nodejs";

async function knownVisitor() {
  const id = (await cookies()).get(visitorCookie)?.value;
  return id && /^[a-f0-9-]{36}$/.test(id) ? id : null;
}

/** Only a saved reaction needs the cookie, so only a click sets it. Reading a page never does. */
async function newVisitor() {
  const id = randomUUID();
  (await cookies()).set(visitorCookie, id, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: visitorMaxAge });
  return id;
}

function page(value: unknown) {
  const path = normalizePath(value);
  if (!path) throw new RequestError("Page not found.", 404);
  return path;
}

export async function GET(request: Request) {
  try {
    const path = page(new URL(request.url).searchParams.get("path"));
    await limit(request, "reaction-read", 120, 60, !usesMemoryStore());
    const visitor = await knownVisitor();
    const [counts, selection] = await Promise.all([readReactions(path), visitor ? readSelection(path, visitor) : null]);
    return json({ counts, selection });
  } catch (error) { return errorResponse(error); }
}

export async function POST(request: Request) {
  try {
    const body = await readSubmission(request);
    const path = page(body.path);
    const { reaction } = body;
    if (reaction !== null && !accepts(path, reaction)) throw new RequestError("Please choose a valid reaction.");
    await limit(request, "reaction-write", 30, 60, !usesMemoryStore());
    const visitor = await knownVisitor() ?? await newVisitor();
    return json({ counts: await saveReaction(path, visitor, reaction), selection: reaction });
  } catch (error) { return errorResponse(error); }
}
