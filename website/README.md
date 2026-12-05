# bhaiyasingh.com

Personal portfolio and publishing hub for Bhaiya Singh.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Plain CSS
- Vercel deployment

## Pages

Home, About, Projects, Certifications (image cards), YouTube (thumbnails, category filter), Blog (`/writing`, native articles and Medium posts), AI Lab, Contact.

The native article `/writing/mcp-vs-tool-calling` compares direct tools with MCP for enterprise agent applications. It opens with an architecture comparison and includes a selectable map of three agents, MCP clients, domain servers and ERP/CRM/ticketing APIs, plus a second application reusing finance tools. It also shows provider adapters for OpenAI, Claude and Gemini converging on a shared business function, explaining where model coupling occurs and what MCP standardizes. The route explorer, invoice workflow, comparison table, decision helper and official references remain available. The interactive examples run entirely in the browser and do not call enterprise systems.

`SystemVisuals.tsx` and `visuals.module.css` implement these vectors and their text equivalents. The enterprise map has distinct desktop and mobile layouts; task selection highlights a complete route and describes the returning result. Server groupings are illustrative, not a required one-to-one mapping. Review both layouts when changing node positions.

The native article `/writing/six-pillars-of-ai-engineering` adapts the supplied Six Pillars HTML into a server-rendered guide to prompt, context, memory, harness, graph and inference engineering. It preserves ten inline SVG diagrams, the illustrative TripMate example, tables, roadmap and glossary. Diagrams have text descriptions and keyboard-focusable horizontal scrolling to keep labels legible on phones; tables also scroll inside the article. The scoped CSS preserves the draft’s six-colour palette without changing the site theme. The article shares the site’s 1160px desktop width and 28px minimum side gutters, with compact spacing on phones. Reading time is static, and article metadata, JSON-LD, a local SVG thumbnail and the shared registry support discovery without article-specific JavaScript. This is an editorial learning framework, not a mandatory architecture or a measured performance claim. The source publication date is 3 December 2026, revised 5 December. See ADR 0007 and `../docs/plans/2026-12-05-six-pillars-blog.md` for content decisions and validation.

## Local development

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. Import the GitHub repository `bhaiyasingh45/bhaiyasingh45`.
2. In Vercel's project setup, set **Root Directory** to `website`.
3. Keep the framework preset as **Next.js**.
4. Deploy.
5. Add `www.bhaiyasingh.com` (primary) and `bhaiyasingh.com` under Project → Settings → Domains.
6. Copy the exact DNS records Vercel displays into Hostinger's DNS editor.

Do not replace existing DNS records until Vercel tells you which records to add or change.

## Environment variables

Shared atomic article reactions use Redis REST, expiring browser preferences and shared limits. Configure KV_REST_API_URL / KV_REST_API_TOKEN (or a complete explicit UPSTASH pair) and ENGAGEMENT_ADMIN_TOKEN, a random secret of at least 32 characters. Validate Origin against HTTP Host after a real test measured legitimate writes returning 403. No email settings are needed. See ADRs 0008, 0010 and 0011.

## Content updates

Videos and external blog posts load automatically from the YouTube and Medium RSS feeds (hourly). Native article metadata lives in `app/lib/articles.ts`; `withLocalArticles` combines those articles with Medium entries, newest first, for the home and blog pages. Native posts remain listed when Medium is unavailable. Local article links open in the same tab; external media open in a new tab. Certifications live in `app/lib/certifications.ts`; images in `public/certs/`.

To add a native article, create a page under `app/writing/<slug>/`, register its title, path, date, category, summary and thumbnail in `app/lib/articles.ts`, and place images in `public/articles/`. The sitemap includes registered article paths automatically. Keep prose and metadata server rendered; use small client components for interactions and scoped CSS modules for layout. Include a canonical URL, article metadata and references supporting technical claims.

Run `npm run lint` and `npm run build` before release. For interactive articles, also check route controls, recommendation branches, keyboard access and mobile layout in a browser. The MCP guide's recommendation logic is a pure function in `app/writing/mcp-vs-tool-calling/decision.ts`, separate from its UI. No new dependencies are required for the MCP guide. Validation results and outstanding manual browser checks are recorded in `../docs/plans/2026-11-29-mcp-tool-calling-blog.md`.

The subsequent diagram and provider-portability work is recorded in `../docs/plans/2026-11-29-mcp-system-visuals.md` and ADR 0005. Local vector geometry review complements the required browser checks; it does not replace them.

Update the page files under `app/`. Project links and profile links are currently maintained in the page source.

Home and Projects share six verified source-backed repositories. Remove README-only placeholders from the website without deleting repositories. See ADR 0009.

Website messaging is deferred. Contact uses external profile links. POST /api/contact returns 410 before parsing submissions or calling a provider, even with old email settings. Form code is dormant. See ADR 0012.

Shared atomic article reactions use Redis REST, expiring browser preferences and shared limits. Configure KV_REST_API_URL / KV_REST_API_TOKEN (or a complete explicit UPSTASH pair) and ENGAGEMENT_ADMIN_TOKEN, a random secret of at least 32 characters. Validate Origin against HTTP Host after a real test measured legitimate writes returning 403. No email settings are needed. See ADRs 0008, 0010 and 0011.

Registered native articles expose Helpful / Needs clarification while prose stays server rendered. /engagement is a protected noindex owner summary. Forms and the launcher remain hidden. Reader preferences last up to 180 days; totals are lifetime reactions rather than verified unique people.
