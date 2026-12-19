# Plan: Futuristic redesign, view counters and signature features (2026-12-19)

## Context
The live site (https://www.bhaiyasingh.com, built from `origin/main` e4ead83, which includes the Skydive article) works,
but the owner finds it "too simple" and wants a futuristic, unique design, an eye-icon view counter for the site and for
each blog post, and a review/fix of every page. There is no `dev` branch: the branches are `main`,
`blog/six-pillars-ai-engineering` (merged) and `content/openai-skydive` (equal to `origin/main`). Work happens in a
detached worktree (`.claude/worktrees/futuristic-redesign`) because local `main` is 7 commits behind and holds another
session's uncommitted files. Nothing is committed or pushed without an explicit instruction naming the branch.

### Measured review of the live site (headless Chrome, 1440×900 and 390×844, all 11 routes returned 200)
- Mobile: the sticky header is 181 CSS px tall (nav wraps into two rows, no menu) and covers ~21% of the viewport while
  reading articles.
- `/youtube`: React hydration error #418 on every load. Cause: `formatDate()` calls `toLocaleDateString()` without a
  time zone inside a client component, so server (UTC) and browser (Dubai) render different dates (e.g. "10 Dec" vs "11 Dec").
- `/writing`: one card title renders as "✨ ’…". The Medium RSS title is written in Unicode "mathematical bold" letters,
  which the feed drops. Filter chips are raw Medium tags with case duplicates ("Agentic AI" and "Agentic Ai"), plus
  "Ai", "Aco", "Gpt 4o".
- `/youtube`: weak categories (an IRCTC voice demo filed under "Cloud & Data", five GITEX videos under "Other").
- `/lab`: "MCP & Tooling" links to `github.com/bhaiyasingh45/MCP`, which returns 404; "Fine-tuning" links to
  `LoRA-Fine-Tuning`, which contains only a README (ADR 0009 forbids README-only listings).
- Fonts load through a render-blocking Google Fonts `@import`.

## Design direction
"Neural interface": dark by default, high contrast (body text at least 7:1, secondary text at least 4.5:1), cyan/violet
signal colours, a grid and glow background, monospace HUD labels, holographic cards with a cursor spotlight, and an
animated neural-network canvas in the home hero. A Day/Night toggle switches to a light theme (persisted, applied by an
inline head script so there is no flash). The earlier dark theme was rejected for low contrast (commit 0327ac0), so
contrast is measured, not assumed.

Native articles keep their current light design on a light "reading surface" (`main:has(> article)` re-declares the
light tokens), because their diagrams and ~170 hard-coded colours were designed for light backgrounds. The sticky
header stays opaque (ADR 0013); reveal behaviour stays as in ADR 0014.

## Changes (all under `website/` unless noted)
1. **Design system**: rewrite `app/globals.css` with dark and light token sets, reading-surface tokens, components and
   responsive rules. Self-host fonts with `next/font/google` (Space Grotesk display, DM Sans body, JetBrains Mono HUD,
   Manrope for articles with `preload: false`); replace the literal `'Manrope'`/`'DM Sans'` names in article CSS
   modules with the matching CSS variables (same fonts, same rendering).
2. **Shell**: new header (desktop nav, compact mobile menu, ⌘K search button, theme toggle, YouTube link), skip link,
   footer with live site stats and a privacy note, background layer.
3. **Pages**: redesign Home (neural hero, live stats, skill ticker, focus areas, interactive terminal, projects with
   generated cover art, videos and posts with counts, certification wall, call to action), About, Projects (cards and
   stage filter), Certifications (issuer filter, badge plates), YouTube (featured video, Shorts rail, category and format
   filters, real view/like counts from RSS), Blog (featured article, normalised categories, view/open counts), Lab
   (verified experiments with related posts and videos), Contact (channel cards; still no email or form, per ADR 0012).
4. **Feeds** (`app/lib/feed.ts`): NFKC-normalise titles and summaries, derive a title from the first sentence when a
   title has no letters, curated video/post taxonomies matched on title first, Shorts detection, YouTube view/like
   counts, stable ids, UTC date formatting (fixes the hydration error).
5. **View counters**: `app/lib/views.ts` and `app/api/views/route.ts`. POST records one view per visitor per path per
   30 minutes (atomic Lua: dedupe key, per-path hash, total, daily hash, HyperLogLog of keyed visitor hashes). GET returns
   counts for a validated batch. Paths are allow-listed; outbound "opens" are only accepted for Medium posts in the current
   feed. Bots are ignored. No cookies, no raw IPs stored. Production requires Redis and hides counters when it is
   unavailable; `next dev` without Redis uses an in-memory store so the UI can be reviewed locally. The owner page
   `/engagement` adds totals, visitors, per-page views, Medium opens and daily views.
6. **Signature features**: ⌘K command palette (search and jump to every page, project, video, post, credential and
   experiment), an interactive terminal on Home, a reading progress bar and a byline view count on native articles.
7. **Lab catalogue**: replace the 404 and README-only links with repositories verified to contain committed code
   (Ticket-Booking-MCP, FunctionGemma-Finetuning, JSON-vs-TOON, A2A-Agent-Protocol, LangChain-DeepAgent,
   redline-horizon-game).

## Docs (same change set)
Root and `website/` READMEs, `CHANGELOG.md`, `CLAUDE.md`, `AGENTS.md`, `docs/visitor-engagement-setup.md`, ADRs
0020–0026, and this plan.

## Verification
- `npm test` (the existing 13 tests plus new view-counter, feed and categorisation tests), `npm run lint`, `npm run build`. The 2026-12-05 changelog says 15; the suite measured 13 on this branch before the change.
- Headless Chrome screenshots of every route at desktop and mobile widths, in both themes, compared with the live
  baseline; check console errors (the /youtube hydration error must be gone), mobile header height, the reading
  surface on articles, keyboard use of the palette and terminal, reduced motion and no-JavaScript visibility.
- Update the navigation browser check for the mobile menu, the themed (still opaque) header and a variable number of
  reveal sections; run it with temporary audited Playwright Core.
- Dependency audit: run `pip-audit` (Python) / `npm audit` (npm) on any package installed, added or upgraded; no known
  vulnerability may remain (a High/Critical finding blocks the change).

## Outcome (2026-12-19)
- **Unit tests**: 26/26 pass (13 existing, 7 view-counter in `tests/views.test.mjs`, 6 feed in `tests/feed.test.mjs`). `npx tsc --noEmit` and ESLint are clean. `npm run build` succeeds with 21 static pages.
- **Browser checks**: `npm run test:navigation` passes at 1365 px and 375 px, without JavaScript, with reduced motion and without IntersectionObserver. `npm run test:integration` passes against a disposable `redis:8-alpine` container (reactions, view counters with real Lua, isolated Chrome).
- **Screenshots**: all 11 routes, desktop and mobile, dark and light themes. Every route returns 200 with no horizontal overflow and no hydration error. The only console errors are the expected 503s from `/api/reactions` with no local Redis. The header is 69 px on desktop and 63 px on mobile (live: 181 px at 390 px).
- **Contrast**: every text pair passes WCAG AA in both themes. `--subtle` was removed from the theme sets after failing (4.14:1 dark, 2.78:1 light).
- **Found while testing and fixed**:
  - missing YouTube statistics rendered as 0 views (`Number("")`);
  - a cached view read could overwrite a just-recorded count, so client merges now only raise counts;
  - the home video strip showed three look-alike GITEX streams, so videos are now picked across topics;
  - the YouTube featured slot showed a live stream whose thumbnail is the channel photo, so live streams are now skipped there;
  - "1 views" wording is now singular for one.
- **Measured locally, not in production**: Playwright waited 30–45 s on some pages because a local browser honours `stale-while-revalidate` on `/api/views`. Vercel strips that directive before the browser, so production is unaffected; screenshot scripts wait for `load` instead.
- **Not changed**: the Medium title "GPT-40 Mini" is the author's own spelling.
- **Dependency audit**: no package was added or upgraded. `npm audit` reports 1 low finding (dev-only `minimatch` via `@typescript-eslint`, GHSA-3924-r96c-gp9w) and no High/Critical.
- **Docs**: ADRs 0020–0026, root and `website/` READMEs, `CHANGELOG.md`, `CLAUDE.md`, `AGENTS.md` and `docs/visitor-engagement-setup.md`.
- Nothing has been committed or pushed.
