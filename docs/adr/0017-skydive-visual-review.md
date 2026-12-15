# ADR 0017: A concise visual Skydive article

Date: 2026-12-16
Status: Accepted; supersedes the client-explorer presentation in ADR 0016. The exposure disclosures and static-only presentation are superseded by ADRs 0018–0019 at the author’s request.

## Context
The author reviewed the published version, found its comparisons weak and its paragraphs too long, and supplied a new outline. Readers should understand the product, impact and caveats quickly.

## Decision
Use an image-led overview, a conceptual two-track interaction comparison, a feature grid, a proportional task-time chart, seven qualitative exposure disclosures, compact opportunity tiles and a limitations checklist. Replace the client selector and duplicated category notes with a single server-rendered native disclosure list. Keep optional detail out of the initial reading path while preserving keyboard and no-JavaScript access. Retain official sources, image provenance, article URL and vendor attribution. Keep risk labels explicitly editorial and avoid percentages or scaled risk bars.

## Alternatives
Shortening paragraphs alone would retain the weak comparison and duplicated content. A larger client dashboard would add controls and reading overhead. A competitor ranking would imply comparative evidence that this article does not possess.

## Consequences
The article has no custom client component, while native disclosure controls remain interactive. Comparisons stack on phones and never require sideways scrolling. Exposure labels express business-model overlap, not probabilities of failure. Preserve shared navigation and reaction behavior. The review was prepared locally; the author subsequently provided a fresh instruction naming `main` for this release.
