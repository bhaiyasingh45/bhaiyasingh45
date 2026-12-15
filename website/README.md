# bhaiyasingh.com

Personal portfolio and publishing hub for Bhaiya Singh.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Plain CSS
- Vercel deployment
- Upstash Redis REST (shared reactions and engagement limits; no extra package)

The Redis adapter accepts Vercel's generated `KV_REST_API_URL` / `KV_REST_API_TOKEN` directly. The original `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` pair is also supported and takes precedence when explicitly configured. Keep each pair complete; partial configuration fails closed. TCP URLs/read-only tokens are not used. See ADR 0011.

## Pages

Shared root metadata uses `/bhaiya.png` as the browser favicon and Apple touch icon, inherited across pages. It reuses the existing square profile photo without adding another image asset (ADR 0015). Browser tab icons may remain cached until the site is reopened/refreshed after deployment.

The shared sticky header uses the opaque white `--surface` background, with no backdrop blur/transparency, so scrolled article text does not show through navigation on desktop or mobile (ADR 0013).

`Reveal.tsx` reconnects observers on pathname changes and discovers streamed main-content sections. `.reveal` is visible by default; only actively observed offscreen nodes receive `reveal-pending`, which cleanup removes. This fixes Home sections remaining at opacity 0 after returning through client navigation or browser Back. Reduced-motion/no-observer/no-JavaScript content stays visible. See ADR 0014 and `npm run test:navigation` for the opt-in isolated-browser regression (same temporary Playwright/Chrome variables as engagement integration).

Home, About, Projects, Certifications (image cards), YouTube (thumbnails, category filter), Blog (`/writing`, native articles and Medium posts), AI Lab, Contact.

Native articles include Helpful / Needs clarification reactions. `/engagement` is a token-protected, noindex owner reaction summary. The current release hides the floating message launcher, article questions and contact form at the user's request. Contact offers LinkedIn/GitHub/YouTube links, and POST `/api/contact` unconditionally returns 410 without reading submissions or calling an email provider. No email environment variables are needed. Form components and the existing Resend dependency remain dormant for possible future restoration; setting old email variables cannot reactivate delivery. See [setup and release checks](../docs/visitor-engagement-setup.md) and ADR 0012. Run `npm test` alongside lint/build for engagement changes.

Home and Projects share `app/lib/projects.ts`: the first four of six verified application/demo/learning entries appear on home. The 5 December 2026 audit removed SQL MCP Server, Knowledge Graph RAG and Reasoning Model From Scratch listings because their committed trees contained only README.md. No repositories were deleted. See ADR 0009 for evidence; verify committed implementation files before adding projects.

`npm run test:integration` exercises the built app against a disposable empty local Redis instance, including the actual Lua updates. Optional isolated Chrome checks use externally installed Playwright Core; see the setup guide for commands. Origin validation uses HTTP Host rather than assuming Next's internal URL hostname matches the browser, after a real HTTP test measured a legitimate POST returning 403 (ADR 0010). Unit tests also cover this regression.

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

Use the integration-created `KV_REST_API_URL` / `KV_REST_API_TOKEN` and set `ENGAGEMENT_ADMIN_TOKEN` to a random secret of at least 32 characters in the intended Vercel environment. The explicit UPSTASH pair is also supported as described above. Do not configure Resend/email variables for this reactions-only release. See the setup guide for owner access and deployment checks.

## Content updates

Videos and external blog posts load automatically from the YouTube and Medium RSS feeds (hourly). Native article metadata lives in `app/lib/articles.ts`; `withLocalArticles` combines those articles with Medium entries, newest first, for the home and blog pages. Native posts remain listed when Medium is unavailable. Local article links open in the same tab; external media open in a new tab. Certifications live in `app/lib/certifications.ts`; images in `public/certs/`.

To add a native article, create a page under `app/writing/<slug>/`, register its title, path, date, category, summary and thumbnail in `app/lib/articles.ts`, and place images in `public/articles/`. The sitemap includes registered article paths automatically. Keep prose and metadata server rendered; use small client components for interactions and scoped CSS modules for layout. Include a canonical URL, article metadata and references supporting technical claims.

Run `npm run lint` and `npm run build` before release. For interactive articles, also check route controls, recommendation branches, keyboard access and mobile layout in a browser. The MCP guide's recommendation logic is a pure function in `app/writing/mcp-vs-tool-calling/decision.ts`, separate from its UI. No new dependencies are required for the MCP guide. Validation results and outstanding manual browser checks are recorded in `../docs/plans/2026-11-29-mcp-tool-calling-blog.md`.

The subsequent diagram and provider-portability work is recorded in `../docs/plans/2026-11-29-mcp-system-visuals.md` and ADR 0005. Local vector geometry review complements the required browser checks; it does not replace them.

Update the page files under `app/`. Project links and profile links are currently maintained in the page source.

## Skydive launch coverage

The native article `/writing/openai-skydive`, “From AI assistants to AI operators,” presents the 14 December 2026 launch as a concise visual guide: product overview, two-track workflow comparison, six capabilities, a proportional vendor task-time chart, a visible seven-row company comparison table with 14 linked product examples, six opportunities and a limitations/access checklist. The earlier client explorer and repeated category notes were replaced with one visible comparison table. Company links point to official product pages, and labels assess category overlap rather than individual company risk. On phones, table rows become labelled blocks with all content visible. Comparison tracks stack on phones without sideways scrolling. Risk labels are qualitative editorial assessments; timing claims retain vendor attribution. Official launch artwork and a Dock icon screenshot are stored locally with provenance in `website/public/articles/skydive/README.md` (relative to the repository root). Metadata, prose and diagrams are server rendered; the registry supports home, writing, sitemap and shared reactions. A small `WorkflowShowcase.tsx` client island animates five fictional desktop tasks (email, spreadsheet, calendar, slides and design) with cursor movement, four steps per task, pause/play and manual advance. It stops offscreen/in background tabs, defaults to still examples for reduced motion and leaves readable examples without JavaScript. No dependencies were added. See ADRs 0016–0019 and `docs/plans/2026-12-16-skydive-visual-review.md` at the repository root for decisions and validation.
