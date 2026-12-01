# Visual guide: MCP or direct tool calling

## Audience and outcome
Enterprise engineers starting an agent or multi-agent application over existing CRM, ERP, HR and ticketing systems need to decide how to expose business capabilities. Build a native article at `/writing/mcp-vs-tool-calling` with practical recommendations, official references and interactive architecture diagrams.

## Design
Preserve the site's DM Sans body and Manrope headings. Use its page `#f6f8fc`, white `#ffffff`, ink `#172033`, blue `#245eea`, teal `#087f8c` and line `#dfe6f0`. Keep narrative text left aligned and below 80 characters per line. Give the architecture explorer the most visual emphasis; keep article sections quiet. The same business capability stays visible while readers switch the integration route. Stack diagram nodes vertically on mobile. No new animation or dependencies.

Wireframe: article header → short recommendation → terminology → interactive request path → enterprise example → comparison → decision helper → production guidance → references.

## Implementation
1. Verify protocol and function-calling concepts using official documentation.
2. Add the article, CSS module, accessible interactive explorer and decision helper.
3. Register the local article in the home and blog listings and sitemap; preserve Medium RSS content.
4. Update root and website READMEs, changelog, ADR and project instructions for native articles.
5. Run lint, type/build checks and browser checks if available, including mobile, keyboard navigation and all recommendation branches.

## Constraints
Do not read credential files, commit, push or deploy. Preserve existing changes in `website/next-env.d.ts` and `website/tsconfig.json`. No external artifact publishing.

## Validation results
- `npm run lint`: passed.
- `npm run build`: passed, including TypeScript and static generation of the article.
- Executed the actual `recommendIntegration` function for all eight input combinations: passed, including missing-access precedence over both an existing MCP candidate and shared consumers.
- Checked local article availability with an empty external feed and sorting before/after external entries: passed.
- Checked generated article anchors, canonical URL and Open Graph type, home/blog native links, and sitemap inclusion: passed.
- Production preview HTTP checks returned 200 with expected content and content types for the article, home, blog, sitemap and SVG thumbnail.
- `git diff --check`: passed.
- Browser discovery returned no connected browsers. Visual layout, real keyboard interaction and click-through checks could not be performed; these remain manual review items. The localhost preview was started on port 3012 for review.
- No dependencies were added, and no commit, push or production deployment was performed. Pre-existing configuration changes and the credential file were left untouched.
