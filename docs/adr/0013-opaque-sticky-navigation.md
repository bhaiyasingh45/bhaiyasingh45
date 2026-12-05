# ADR 0013: Opaque sticky navigation

## Context
The user's screenshot shows article heading text through the sticky header, interfering with navigation legibility. The existing background is rgba(255,255,255,.72), with backdrop blur/saturation. The user explicitly requested a nontransparent header.

## Decision
Use the existing opaque white `--surface` token for the shared header and remove standard/WebKit backdrop filters. Preserve sticky positioning, navigation layout, border and shadow on all viewports. Record this user preference in AGENTS.

## Alternatives and consequences
Increasing opacity while retaining transparency would still allow content bleed-through. Increasing blur would preserve the rejected glass effect. Solid white fully covers underlying article content and works without backdrop-filter support. This supersedes the frosted-glass header styling recorded in the older changelog. No dependencies, API or article-content changes are required.
