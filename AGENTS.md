# Project instructions

Follow the user's global working preferences, including updating README files and CHANGELOG.md, saving plans in docs/plans, recording decisions in docs/adr, and never committing or pushing without an explicit instruction naming the branch. Never read credential files.

## Website content

- Keep the shared sticky header background opaque (`var(--surface)`) in both themes; the user rejected article text showing through the former translucent header. Do not restore backdrop transparency (ADR 0013).
- Keep `.reveal` visible by default. Only observed offscreen nodes may get `reveal-pending`; reconnect on pathname changes, discover streamed content and clear pending state on cleanup. The prior mount-only observer left a Home section at opacity 0 at viewport top 201px after client navigation. Preserve no-JavaScript/reduced-motion visibility and the navigation regression (ADR 0014).

- The Next.js website lives in `website/`; run its scripts from that directory.
- Native articles use App Router pages under `website/app/writing/`. Register their FeedItem metadata in `website/app/lib/articles.ts` so the home, blog and sitemap can include them. Medium RSS remains supported.
- Keep article prose and metadata server rendered. Use small client components for interactive explanations, accessible native controls, and CSS modules for article-specific styles.
- Both local and RSS article lists use `withLocalArticles`; native links stay in the same tab.
- Diagrams must remain understandable on mobile and without motion. Source protocol claims from official documentation; distinguish editorial recommendations and illustrative examples from measured results.
- Direct tools and MCP adapters should be described as alternative interfaces to reusable business capabilities. MCP does not replace existing enterprise APIs or provide workflow orchestration by itself.
- The MCP guide's `SystemVisuals.tsx` contains its opening comparison, selectable enterprise topology and provider portability diagram; `visuals.module.css` provides separate desktop/mobile map layouts. Keep host/client boundaries and text equivalents when changing diagrams.
- Distinguish model/provider API adapters from business functions. Direct tools can be provider-independent behind adapters; MCP standardizes client/server tool access and does not remove model capability differences.

## Design system and signature features (2026-12-19)

- Theme (ADRs 0020, 0027): light by default at the owner's request, with a persisted dark toggle applied by the inline head script in `app/lib/theme-script.ts`. Do not switch the default back to dark without a new request. Tokens live in `app/globals.css`. A dark theme was rejected once for low contrast (commit 0327ac0), so measure contrast whenever a token changes: body text at least 7:1, every other text at least 4.5:1 in both themes. `--subtle` was removed from the theme sets after measuring 4.14:1 (dark) and 2.78:1 (light); do not reintroduce it for text there.
- Native articles render on the light reading surface (`main:has(> article)` re-declares the old light tokens). Their diagrams and ~170 hard-coded colours were drawn for light backgrounds; do not re-colour them to follow the dark theme.
- Fonts are self-hosted with `next/font/google` and exposed as CSS variables (ADR 0023). Article CSS modules use `var(--font-manrope)` / `var(--font-dm-sans)`, never literal family names. Do not restore the render-blocking Google Fonts `@import`.
- Feeds (ADR 0024): `feed.ts` stores ISO dates and `formatDate` formats in UTC. A time-zone dependent date in a client component caused React hydration error #418 on `/youtube` in production. Missing YouTube statistics stay `undefined`, never 0. Titles are NFKC-normalised, and trailing hashtags are stripped for display only (categorisation still sees them). Categories come from the curated taxonomies, not raw Medium tags.
- View counters (ADR 0021): record only allow-listed paths (`trackedPaths`) and Medium ids in the current feed. No cookies, no raw IPs, bots never counted. Production without Redis returns 503 and hides every counter; only `next dev` uses the in-memory store. Client merges only raise counts, and per-item zero counts stay hidden.
- Command palette and terminal (ADR 0022) read the shared content modules (`site.ts` `toolbox`, `projects.ts`, `lab.ts`, `certifications.ts`) and `/api/search`; keep them in sync through those modules, not copies. Keep keyboard access (⌘K / Ctrl K, `/`, arrows, Enter, Escape) and the touch command chips.
- The Next Shift (ADR 0028): `/next-shift` and nine industry pages. Content is in `app/lib/next-shift.ts`; every claim was checked on 2026-12-25 (`docs/next-shift-sources.md`), so verify the source before changing one and keep the "In daily use / Early sites / Our projection" labels honest. The 3D engine is in `app/next-shift/engine/` with `three` pinned to 0.170.0. Never list scene labels for an industry whose scene is not ready: that crashed the original on every switch. Keep the scene clear: controls stay in one slim row and the text opens on request (the owner rejected a fixed panel). Keep `public/next-shift/licenses.txt` with the models, and render the stills again after changing a scene, camera or light.
- Lab (ADR 0025): list only repositories verified to contain committed code. `MCP` returned 404 and `LoRA-Fine-Tuning` holds only a README; do not restore them.
- Mobile navigation (ADR 0026): links collapse behind `.menu-toggle` below 1080 px. Keep `aria-expanded`/`aria-controls`, closing on link choice, Escape and route change. The live header measured 181 px at 390 px wide; `npm run test:navigation` asserts at most 80 px at 640 px and below.
- Contact stays external profile links only, as cards (ADR 0012): no form, inbox or email address.

## Visitor engagement and projects

- Redis configuration accepts generated `KV_REST_API_URL` / `KV_REST_API_TOKEN` or explicit `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`. An explicitly started UPSTASH pair takes precedence; incomplete pairs fail closed. Never mix pairs or use TCP/read-only values. REST requests and rate limits must share the same selection (ADR 0011).

- `website/app/lib/projects.ts` is the shared catalogue for home (first four) and Projects (all). Verify committed implementation files, not size alone. The 2026-12-05 audit found SQL-MCP-Server, Knowledge-Graph-RAG and Reasoning-Model-From-Scratch contain only README.md; see ADR 0009 before restoring them. Website cleanup never authorizes repository deletion.
- `writing/layout.tsx` adds feedback only to registered native articles. Keep prose server rendered and validate article slugs on the server. Medium engagement stays separate.
- Reactions require atomic Upstash REST updates and honest unavailable states. Counts are lifetime reactions, not verified unique visitors. Keep the `bs-reader` cookie/preference expiry (180 days) and privacy text aligned.
- Current release is reactions-only: keep message launcher, article question disclosure and contact form hidden. Contact uses external profile links. POST `/api/contact` must return 410 before parsing any body or accessing a provider, even if email settings exist. Dormant form components/dependency do not authorize restoring email or adding an inbox; see ADR 0012.
- `/engagement` is a noindex owner dashboard protected by server-only `ENGAGEMENT_ADMIN_TOKEN` (at least 32 characters). Never put secrets in URLs, browser storage, client configuration or logs. It shows reaction totals plus anonymous view analytics (ADR 0021); view analytics load separately so a view-storage failure never hides reactions.
- Run `npm test`, lint and build from `website/` for engagement changes. Record hosted Redis checks separately; no email setup or delivery checks apply to the current release. Historical message-flow evidence is superseded by ADR 0012.
- Origin validation must use the actual incoming HTTP Host with the URL scheme, not assume Next's internal URL hostname is the public destination. The real HTTP integration run measured 403 for a legitimate POST before this fix; retain its regression test and reject unrelated/internal-host origins. Do not trust arbitrary forwarded-host headers (ADR 0010).
- `npm run test:integration` requires a fresh disposable empty loopback Redis and a production build; never point it at production data. Optional headless Chrome tests use a fresh isolated profile and temporary audited Playwright Core, with mail configuration explicitly empty. This validates real Lua/browser paths without production delivery claims.

## Skydive article

- `/writing/openai-skydive` is launch analysis dated 15 December 2026. Preserve primary-source citations, vendor attribution for timings, and explicit editorial labels for startup exposure/forecasts. Do not present this as a hands-on review.
- Official artwork and the Dock icon screenshot live in `website/public/articles/skydive/` with source URLs in its README. Do not replace them with invented product branding. Keep the concise visual layout, mobile comparison tracks and visible company comparison table. Named product links must use verified official sources; browser agents, dictation tools and enterprise automation are different scopes, not equivalent replacements. The duplicate client explorer was removed after the author rejected the text-heavy first version; do not restore it. Startup exposure labels are qualitative editorial opinions and the timing chart compares reported task duration, not general productivity (ADRs 0016–0019).

- The five-window Skydive workflow showcase uses fictional data and must stay labelled as illustrative, never an actual Skydive recording or device access. Keep pause/play, manual advance, reduced-motion stills, offscreen/background pause and no-JavaScript readability (ADR 0019).
