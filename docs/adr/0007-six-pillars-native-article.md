# ADR 0007: Adapt the Six Pillars HTML as a native server-rendered article

## Context
The supplied HTML contains a complete beginner guide with ten original SVG diagrams, author placeholders, a standalone document theme and browser scripts for reading time and progress. The site already publishes native App Router articles and merges their registry metadata into its home, blog and sitemap. The draft uses a `/blog/` canonical that does not match the site's `/writing/` convention.

## Decision
Create `/writing/six-pillars-of-ai-engineering` as a static server component with scoped CSS, inline SVG illustrations and descriptive SVG titles/descriptions. Preserve the draft's structure and six-colour palette inside the existing site shell. Replace author placeholders with Bhaiya Singh, retain 3 December 2026 as publication date and record 5 December as the revision date. Use the native route consistently in canonical, Open Graph and BlogPosting metadata, with a local SVG listing thumbnail and registry entry.

Compute the displayed reading estimate while adapting the source; omit the draft's scroll-progress script. Use focusable horizontal scrolling regions to preserve diagram labels on small screens, descriptions for assistive technology, and contained scrolling tables. Prose remains readable without JavaScript or motion. Add no dependencies, HTML injection pipeline, CMS or new client component.

Treat the six pillars as an editorial learning framework with overlapping boundaries. Qualify stateless API memory, prompt reliability, model-specific reasoning advice and unmeasured performance outcomes. Keep the TripMate example explicitly illustrative, paraphrase lengthy attributed quotations, and remove the Analytics Vidhya reference because its page could not be verified. Other retained references were checked against their publishers on 5 December 2026. Link model-dependent prompting advice to OpenAI's official reasoning documentation.

At 390px, browser measurement found the sticky site header was 181px tall while the inherited anchor offset was only 145px. At 320px the header wraps again to about 235px. Set the mobile article heading offset to 220px, increasing to 280px at widths up to 360px, so contents links leave the target visible below the header. Keep this check when changing header wrapping or article offsets.

Use the site’s existing `--max` container width (1160px) and 28px minimum desktop side gutters for this article. The initial 820px cap left excessive empty side margins in the user’s desktop review. Widen the prose, diagrams and tables together; retain the existing compact mobile layout. This follows the user’s explicit width preference.

## Alternatives
Serving the original HTML or embedding it in an iframe would duplicate site chrome and bypass native metadata and article conventions. A raw HTML injection approach makes review and future React edits harder. Shrinking diagram text to phone width would make labels difficult to read. Replacing all illustrations would discard useful supplied content. A new rendering package or client progress widget is unnecessary for this static guide.

## Consequences
The complete article is server rendered and appears in existing discovery paths. Diagrams can be read at a stable minimum width by scrolling, including with a keyboard; mobile captions explain that interaction. Future prose, diagram or reading-time changes require source edits. SVG thumbnails follow the existing site convention; social platforms that require raster preview images may not display this thumbnail. No installation or dependency audit is needed.
