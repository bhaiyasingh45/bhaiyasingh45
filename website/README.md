# bhaiyasingh.com

Personal portfolio and publishing hub for Bhaiya Singh.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Plain CSS (design tokens in `app/globals.css`)
- Self-hosted fonts through `next/font/google` (Space Grotesk, DM Sans, JetBrains Mono, Manrope)
- three.js 0.170.0 for `/next-shift` only
- Vercel deployment
- Upstash Redis REST (shared reactions, anonymous view counters and engagement limits; no extra package)

The Redis adapter accepts Vercel's generated `KV_REST_API_URL` / `KV_REST_API_TOKEN` directly. The original `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` pair is also supported and takes precedence when explicitly configured. Keep each pair complete; partial configuration fails closed. TCP URLs/read-only tokens are not used. See ADR 0011.

## Pages

Shared root metadata uses `/bhaiya.png` as the browser favicon and Apple touch icon, inherited across pages. It reuses the existing square profile photo without adding another image asset (ADR 0015). Browser tab icons may remain cached until the site is reopened/refreshed after deployment.

The shared sticky header uses the opaque, themed `--surface` background (#ffffff light, #0d1526 dark) with no backdrop blur/transparency, so scrolled article text does not show through navigation on desktop or mobile (ADR 0013). Below 1080 px the links collapse behind a menu button with `aria-expanded`/`aria-controls`; the menu closes on link choice, Escape and route changes. The mobile header measures 63 px (the previous wrapping header measured 181 px at 390 px wide); see ADR 0026.

`Reveal.tsx` reconnects observers on pathname changes and discovers streamed main-content sections. `.reveal` is visible by default; only actively observed offscreen nodes receive `reveal-pending`, which cleanup removes. This fixes Home sections remaining at opacity 0 after returning through client navigation or browser Back. Reduced-motion/no-observer/no-JavaScript content stays visible. See ADR 0014 and `npm run test:navigation` for the opt-in isolated-browser regression (same temporary Playwright/Chrome variables as engagement integration).

Home, About, Projects, Certifications (badge cards with an issuer filter), YouTube (featured video, Shorts rail, topic and format filters, YouTube's own view/like counts), Blog (`/writing`: featured native article, topic and source filters, native articles and Medium posts), AI Lab (verified experiments, ADR 0025), Contact (external profile cards only).

### The Next Shift (ADR 0028)

`/next-shift` and `/next-shift/<industry>` show nine workplaces in 3D, each drawn twice: people on the day shift, robots on the next one. The stage (`app/next-shift/Stage.tsx`) sits in the route layout, so changing industry keeps the loaded models. A divider wipes between the shifts; one open task switches to side by side. The controls are a thin timeline and one slim row over the scene: play, time, speed, music, sound, lists for workplace and task (`Picker.tsx`), views, Like and Details, and a corner button opens full screen. Every page in this route starts with `PageTop`, so links land on the scene and not on the text below it. A narration with captions starts by itself, silent until the first click or tap because browsers require one (ADR 0029). It plays like a video (ADR 0031): `program.ts` lists the chapters of a workplace, `player.ts` keeps the position, `Timeline.tsx` seeks in it, and the scene, captions and lists follow. After the last task the stage says that the workplace is finished and offers the next one.

- **Content**: `app/lib/next-shift.ts`. Each task has a readiness label and sources; check a claim against its source before editing it (`../docs/next-shift-sources.md`). Task keys must match the `spots` in `engine/scenes-*.js`.
- **Voice**: words in `app/lib/next-shift-narration.ts`, recordings in `public/next-shift/voice/`, timings in `app/lib/next-shift-voice.json`. After changing words, record again: `scripts/voiceover/README.md`. A unit test fails until you do.
- **Music**: `public/next-shift/music.mp3`, an original loop written by `scripts/voiceover/music.py` and played by `music.ts` about 17 dB below the voice. It loads only after the first click or tap.
- **Engine**: `app/next-shift/engine/`. `index.js` renders, `lighting.js` sets the mood, `scenes-*.js` hold the supplied workplaces. It loads only in the browser, through a dynamic import.
- **Assets**: `public/next-shift/` holds robot and character models, licence texts (keep them with the models) and three stills per workplace (`-day`, `-next`, and `-both` for link previews). Render the stills again after changing a scene, camera or light.
- **Loading**: about 6 MB, started automatically from 900 px wide and on request below that or with data saver. Without WebGL or JavaScript the stills or the task index remain.
- **Test**: `npm run test:next-shift` after `npm run build`, with the same variables as `test:navigation`.

### Design system (ADR 0020)

The "neural interface" design is light (white) by default, with a header toggle for a dark theme (ADR 0027). The choice is stored in `localStorage` (`bs-theme`) and applied before first paint by the inline head script in `app/lib/theme-script.ts`. Tokens for both themes live in `app/globals.css`. Body text measures at least 7:1 contrast and every other text at least 4.5:1 in both themes; re-measure when changing a token. Native articles keep their original light design on a "reading surface" (`main:has(> article)`), so their diagrams look the same in both themes. Signature visuals: a neural-network canvas in the home hero (paused offscreen and in background tabs; one still frame for reduced motion), cursor spotlight cards, generated project cover art, a credential wall and a skills ticker.

### Signature features (ADR 0022)

- **⌘K / Ctrl K command palette** (`components/CommandPalette.tsx`): search and jump to every page, project, experiment, credential, video and post. Videos and Medium posts load once from `GET /api/search`. The header search button and `/` also open it.
- **Interactive terminal** on Home (`components/Terminal.tsx`): `help`, `whoami`, `stack`, `projects`, `lab`, `videos`, `posts`, `certs`, `cd <page>`, `open <site>`, `theme`, `views` and `sudo hire-me`, with Tab completion, history and tappable command chips.
- A reading-progress bar and a byline view count on native articles.
- **Views and a Like on every page** (ADR 0030): a bar above the footer, and the same two in the Next Shift control row.

### View counters (ADR 0021)

An eye icon shows anonymous counts: site views and approximate visitors in the home hero and footer, views on native articles (byline and cards) and "opens" on Medium cards (clicks from this site; Medium's own read counts are not available). `POST /api/views` records one view per visitor per page per 30 minutes in one atomic Lua script. It never sets cookies or stores IP addresses: a visitor is a keyed hash of IP and user agent, and unique visitors use a HyperLogLog. Only navigation pages and registered native articles count. Opens are accepted only for Medium posts in the current feed. Crawlers, link previews and headless browsers are answered but never counted. `GET /api/views` returns a batch of counts with a 30-second CDN cache. Production without Redis returns 503 and every counter stays hidden. A per-item count of zero is also hidden. Client merges only raise counts, so a cached read can never lower a number that was just recorded.

`components/PageReactions.tsx`, in the root layout, shows the current page's views and a Like on every counted page; articles also offer "Needs clarification". `GET /api/reactions?path=` and `POST {path, reaction}` accept the paths in `trackedPages`. Likes are stored under the earlier name `helpful`, so older votes count (`lib/reactions.ts`). Only a click sets the `bs-reader` cookie. `next dev` without Redis keeps likes in memory.

`/engagement` is a token-protected, noindex owner dashboard: page views, approximate visitors, daily views for 30 days, Medium opens, and one table with the views and likes of every page. Visits to it are not counted. The current release hides the floating message launcher, article questions and contact form at the user's request. Contact offers LinkedIn, GitHub, YouTube, Hugging Face and Medium links as cards, and POST `/api/contact` unconditionally returns 410 without reading submissions or calling an email provider. No email environment variables are needed. Form components and the existing Resend dependency remain dormant for possible future restoration; setting old email variables cannot reactivate delivery. See [setup and release checks](../docs/visitor-engagement-setup.md) and ADR 0012. Run `npm test` alongside lint/build for engagement changes.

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

Without Redis settings, `next dev` keeps view counts in memory so the counters can be reviewed locally. They reset on restart. Headless browsers are not counted, so automated screenshots show no counts; a normal browser does. Production never uses the memory store.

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

Videos and external blog posts load automatically from the YouTube and Medium RSS feeds (hourly). `app/lib/feed.ts` stores ISO dates (formatted in UTC by `lib/format.ts`, so server and browser agree), NFKC-normalises titles, strips trailing hashtags from video titles for display, keeps missing YouTube statistics as unknown rather than 0, and assigns topics from curated taxonomies (ADR 0024). Native article metadata lives in `app/lib/articles.ts`; `withLocalArticles` combines those articles with Medium entries, newest first, for the home and blog pages. Native posts remain listed when Medium is unavailable. Local article links open in the same tab; external media open in a new tab. Certifications live in `app/lib/certifications.ts`; images in `public/certs/`.

To add a native article, create a page under `app/writing/<slug>/`, register its title, path, date, category, summary and thumbnail in `app/lib/articles.ts`, and place images in `public/articles/`. The sitemap includes registered article paths automatically. Keep prose and metadata server rendered; use small client components for interactions and scoped CSS modules for layout. Include a canonical URL, article metadata and references supporting technical claims.

Run `npm run lint` and `npm run build` before release. For interactive articles, also check route controls, recommendation branches, keyboard access and mobile layout in a browser. The MCP guide's recommendation logic is a pure function in `app/writing/mcp-vs-tool-calling/decision.ts`, separate from its UI. No new dependencies are required for the MCP guide. Validation results and outstanding manual browser checks are recorded in `../docs/plans/2026-11-29-mcp-tool-calling-blog.md`.

The subsequent diagram and provider-portability work is recorded in `../docs/plans/2026-11-29-mcp-system-visuals.md` and ADR 0005. Local vector geometry review complements the required browser checks; it does not replace them.

Shared content lives in `app/lib/`: `site.ts` (navigation, profile links, socials, focus topics and the `toolbox` used by About and the terminal), `projects.ts` (verified projects, ADR 0009), `lab.ts` (verified Lab experiments, ADR 0025), `certifications.ts` and `articles.ts`. Pages, the command palette and the terminal all read these modules.

## Tests

- `npm test`: 35 unit tests (Next Shift content, scenes, voice and assets in `tests/next-shift.test.mjs`, reactions and engagement, view counters in `tests/views.test.mjs`, feed parsing and UTC dates in `tests/feed.test.mjs`). `tests/harness.mjs` loads TypeScript route modules for the tests.
- `npm run test:next-shift`: isolated Chrome against a production build. It covers the divider, fast industry switching, deep links, phones, no WebGL, reduced motion, no JavaScript and no third-party requests.
- `npm run test:navigation`: isolated headless Chrome against a production build at 1365 px and 375 px. It covers the mobile menu, back navigation, the opaque header (at most 80 px tall on phones), no-JavaScript, reduced motion and no-IntersectionObserver visibility.
- `npm run test:integration`: real Redis Lua for reactions and view counters (dedupe, visitor HyperLogLog, bot exclusion, batched reads, owner totals) plus optional isolated Chrome checks. See the setup guide for the disposable Redis container.

## Skydive launch coverage

The native article `/writing/openai-skydive`, “From AI assistants to AI operators,” presents the 14 December 2026 launch as a concise visual guide: product overview, two-track workflow comparison, six capabilities, a proportional vendor task-time chart, a visible seven-row company comparison table with 14 linked product examples, six opportunities and a limitations/access checklist. The earlier client explorer and repeated category notes were replaced with one visible comparison table. Company links point to official product pages, and labels assess category overlap rather than individual company risk. On phones, table rows become labelled blocks with all content visible. Comparison tracks stack on phones without sideways scrolling. Risk labels are qualitative editorial assessments; timing claims retain vendor attribution. Official launch artwork and a Dock icon screenshot are stored locally with provenance in `website/public/articles/skydive/README.md` (relative to the repository root). Metadata, prose and diagrams are server rendered; the registry supports home, writing, sitemap and shared reactions. A small `WorkflowShowcase.tsx` client island animates five fictional desktop tasks (email, spreadsheet, calendar, slides and design) with cursor movement, four steps per task, pause/play and manual advance. It stops offscreen/in background tabs, defaults to still examples for reduced motion and leaves readable examples without JavaScript. No dependencies were added. See ADRs 0016–0019 and `docs/plans/2026-12-16-skydive-visual-review.md` at the repository root for decisions and validation.
