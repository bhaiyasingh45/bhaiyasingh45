// Messaging is intentionally disabled for the reactions-only release.
// Do not read submissions or call any provider, even if old email settings exist.
export async function POST() {
  return Response.json(
    { error: "Website messaging is currently disabled. Please connect on LinkedIn." },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
