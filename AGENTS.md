# Project instructions

Follow the user's global working preferences, including updating README files and CHANGELOG.md, saving plans in docs/plans, recording decisions in docs/adr, and never committing or pushing without an explicit instruction naming the branch. Never read credential files.

## Website content

- Keep the shared sticky header background opaque (`var(--surface)`); the user rejected article text showing through the former translucent header. Do not restore backdrop transparency (ADR 0013).
- Keep `.reveal` visible by default. Only observed offscreen nodes may get `reveal-pending`; reconnect on pathname changes, discover streamed content and clear pending state on cleanup. The prior mount-only observer left a Home section at opacity 0 at viewport top 201px after client navigation. Preserve no-JavaScript/reduced-motion visibility and the navigation regression (ADR 0014).

- The Next.js website lives in `website/`; run its scripts from that directory.
- Native articles use App Router pages under `website/app/writing/`. Register their FeedItem metadata in `website/app/lib/articles.ts` so the home, blog and sitemap can include them. Medium RSS remains supported.
- Keep article prose and metadata server rendered. Use small client components for interactive explanations, accessible native controls, and CSS modules for article-specific styles.
- Both local and RSS article lists use `withLocalArticles`; native links stay in the same tab.
- Diagrams must remain understandable on mobile and without motion. Source protocol claims from official documentation; distinguish editorial recommendations and illustrative examples from measured results.
- Direct tools and MCP adapters should be described as alternative interfaces to reusable business capabilities. MCP does not replace existing enterprise APIs or provide workflow orchestration by itself.
- The MCP guide's `SystemVisuals.tsx` contains its opening comparison, selectable enterprise topology and provider portability diagram; `visuals.module.css` provides separate desktop/mobile map layouts. Keep host/client boundaries and text equivalents when changing diagrams.
- Distinguish model/provider API adapters from business functions. Direct tools can be provider-independent behind adapters; MCP standardizes client/server tool access and does not remove model capability differences.

## Visitor engagement and projects

- Redis configuration accepts generated `KV_REST_API_URL` / `KV_REST_API_TOKEN` or explicit `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`. An explicitly started UPSTASH pair takes precedence; incomplete pairs fail closed. Never mix pairs or use TCP/read-only values. REST requests and rate limits must share the same selection (ADR 0011).

- `website/app/lib/projects.ts` is the shared catalogue for home (first four) and Projects (all). Verify committed implementation files, not size alone. The 2026-12-05 audit found SQL-MCP-Server, Knowledge-Graph-RAG and Reasoning-Model-From-Scratch contain only README.md; see ADR 0009 before restoring them. Website cleanup never authorizes repository deletion.
- `writing/layout.tsx` adds feedback only to registered native articles. Keep prose server rendered and validate article slugs on the server. Medium engagement stays separate.
- Reactions require atomic Upstash REST updates and honest unavailable states. Counts are lifetime reactions, not verified unique visitors. Keep the `bs-reader` cookie/preference expiry (180 days) and privacy text aligned.
- Current release is reactions-only: keep message launcher, article question disclosure and contact form hidden. Contact uses external profile links. POST `/api/contact` must return 410 before parsing any body or accessing a provider, even if email settings exist. Dormant form components/dependency do not authorize restoring email or adding an inbox; see ADR 0012.
- `/engagement` is a noindex owner reaction summary protected by server-only `ENGAGEMENT_ADMIN_TOKEN` (at least 32 characters). Never put secrets in URLs, browser storage, client configuration or logs. It contains reaction totals only.
- Run `npm test`, lint and build from `website/` for engagement changes. Record hosted Redis checks separately; no email setup or delivery checks apply to the current release. Historical message-flow evidence is superseded by ADR 0012.
- Origin validation must use the actual incoming HTTP Host with the URL scheme, not assume Next's internal URL hostname is the public destination. The real HTTP integration run measured 403 for a legitimate POST before this fix; retain its regression test and reject unrelated/internal-host origins. Do not trust arbitrary forwarded-host headers (ADR 0010).
- `npm run test:integration` requires a fresh disposable empty loopback Redis and a production build; never point it at production data. Optional headless Chrome tests use a fresh isolated profile and temporary audited Playwright Core, with mail configuration explicitly empty. This validates real Lua/browser paths without production delivery claims.

## Skydive article

- `/writing/openai-skydive` is launch analysis dated 15 December 2026. Preserve primary-source citations, vendor attribution for timings, and explicit editorial labels for startup exposure/forecasts. Do not present this as a hands-on review.
- Official artwork and the Dock icon screenshot live in `website/public/articles/skydive/` with source URLs in its README. Do not replace them with invented product branding. Keep the concise visual layout, mobile comparison tracks and visible company comparison table. Named product links must use verified official sources; browser agents, dictation tools and enterprise automation are different scopes, not equivalent replacements. The duplicate client explorer was removed after the author rejected the text-heavy first version; do not restore it. Startup exposure labels are qualitative editorial opinions and the timing chart compares reported task duration, not general productivity (ADRs 0016–0019).

- The five-window Skydive workflow showcase uses fictional data and must stay labelled as illustrative, never an actual Skydive recording or device access. Keep pause/play, manual advance, reduced-motion stills, offscreen/background pause and no-JavaScript readability (ADR 0019).
