# Changelog

## 2026-12-26 — The Next Shift plays like a video
- Fix the voice going silent after "Here are three jobs": each recording stopped at its end unless "Play tour" was pressed. The introduction now continues into every task, and the end says "finished" with **Watch again** and **Next** (ADR 0031). The main page continues into Manufacturing.
- Add a timeline with one part per task: click, drag or use the arrow keys to move. Add the time, five speeds (0.75× to 2×, voice and scene together) and soft original background music with its own switch. "Play tour" is gone, because the story now always continues.
- The speaker button turns off all sound while captions and scenes go on. If a recording does not load, its words still appear and the story moves on.
- Fix the home page emptying in browsers without `IntersectionObserver`; it also made the navigation test fail now and then.
- Tests: 35 unit tests; the browser test plays a whole workplace and covers the timeline, speed, music and a missing recording. No package added.

## 2026-12-26 — Likes and views on every page
- Every page now shows its own view count and a Like button above the footer. The Next Shift also shows both in the control row under the scene. The site totals stay in the footer (ADR 0030).
- On articles, "Helpful" is now "Like"; votes saved earlier count as likes. "Needs clarification" stays as a second choice.
- Opening a page no longer sets the `bs-reader` cookie; only choosing a reaction does.
- The owner dashboard lists every page with its views and likes in one table. `/api/reactions` takes `path` instead of `article`.
- Tests: 34 unit tests; the Redis and browser tests cover likes, earlier votes, a failed save and the bar on every page. No package added; `npm audit`: 1 low (the existing dev-only `minimatch`).

## 2026-12-26 — The voice starts by itself
- The narration on `/next-shift` starts on landing; the Listen button is gone. Browsers block sound before the first click or tap on a site, so for visitors arriving from elsewhere the captions and scene start silently, and their first click, tap or key press starts the voice from the beginning.
- A small speaker button turns the voice off, and it stays off for the visit. The voice begins over the still images instead of waiting for the 3D scene.

## 2026-12-26 — A voice for The Next Shift
- Add a spoken narration, with captions, to the introduction, all nine workplaces and all 29 tasks (39 recordings, about 11 minutes, 3.8 MB in total, each loaded only when played). It tells what a person does today, what the robot does, how real it is, and what stays with people (ADR 0029).
- **Listen** starts it; nothing plays by itself. The divider opens the side being described, and side by side the other half dims. A tour brings the voice with it and waits for each narration to end. Pause, another tab, or scrolling away pauses it.
- The voice is a copy of the owner's own, made from a sample recording with the open Qwen3-TTS model on the owner's computer (`website/scripts/voiceover/`). The page says so. The recording is not in the repository, and no package, service or key is added to the site. Tests check that every recording matches its words (32 unit tests).

## 2026-12-26 — The Next Shift opens on the scene
- Fix links that opened `/next-shift` part-way down, on the task table: Next.js scrolls to a page's own content, and the stage sits above it in the layout. Clicking through from a scrolled page, such as the home teaser, landed 762 px down. The browser test now covers it.

## 2026-12-25 — The Next Shift
- Add `/next-shift`: nine workplaces in 3D, each shown twice, with people on the day shift and robots on the next one. A draggable divider wipes between them; opening one task shows both workers side by side. Nine industry pages, an index of all 29 tasks (12 in daily use, 13 at early sites, 4 our projection), a guided tour, and links to single tasks (ADR 0028).
- Rebuild the renderer of the supplied page: day and evening lighting, real rooms and skies, glow, capped resolution, and no crash when switching industry quickly. The page wheel scrolls normally; Ctrl/⌘ + wheel zooms.
- Keep the scene clear: a slim row with a workplace list, previous/next, a task list, Details, tour and pause replaces the large panel. Details open on request, and a button shows the stage in full screen.
- Smooth edges at every quality level and recover quality after a slow moment. Scene labels no longer sit under the divider.
- Correct or re-source about a dozen claims after checking each against its source (`docs/next-shift-sources.md`).
- Stills carry the divider before the 3D loads, on phones (3D starts on request), without WebGL and as link previews.
- Add the page to the header, home, ⌘K palette, terminal, sitemap and view counters. The header drops its text labels below 1280 px (was 1220 px) to fit nine links.
- Add `three@0.170.0`. `npm audit`: 1 low (the existing dev-only `minimatch`), no High/Critical. Tests: 30 unit tests, plus `npm run test:next-shift`.

## 2026-12-19 — Light theme by default
- Make the white (light) theme the default at the owner's request; the dark theme stays available through the header toggle, the ⌘K palette and the terminal `theme` command, and a saved choice is still remembered. The browser theme colour is now white (ADR 0027, superseding the default in ADR 0020).

## 2026-12-19 — Futuristic redesign, view counters and signature features
- Redesign every page with a "neural interface" theme: dark by default with a persisted light toggle and measured contrast (body text at least 7:1, other text at least 4.5:1, in both themes). Native articles keep their light design on a reading surface (ADR 0020).
- Home: neural-network hero with live site stats, skills ticker, focus areas, an interactive terminal, project cards with generated cover art, videos picked across topics, latest posts, a credential wall and a LinkedIn call to action.
- YouTube: featured video (live-stream thumbnails excluded), Shorts rail, topic and format filters, and YouTube's own view/like counts. Blog: featured native article with topic and source filters. Certifications: badge cards with an issuer filter. Projects: stage filter. About: facts and toolbox. Contact: profile cards (still no form or email, ADR 0012).
- Add anonymous eye-icon view counters: site views and visitors (hero, footer), native article views (bylines, cards) and Medium "opens" from this site. No cookies, no stored IP addresses, bots not counted, one view per visitor per page per 30 minutes. `/engagement` becomes an owner dashboard with views, visitors, daily views, views per page and opens next to the reactions (ADR 0021).
- Add a ⌘K / Ctrl K command palette over every page, project, experiment, credential, video and post (`/api/search`), a home terminal, and a reading-progress bar on articles (ADR 0022).
- Mobile: links collapse behind a menu button below 1080 px. The header at 390 px wide drops from 181 px (wrapping links) to 63 px (ADR 0026).
- Fix React hydration error #418 on `/youtube`: dates were formatted in the browser's time zone; they are now stored as ISO and formatted in UTC (ADR 0024).
- Fix feed text: a Medium title in Unicode "mathematical bold" letters rendered as "✨ ’" (now NFKC-normalised); raw, case-duplicated Medium tags ("Agentic AI" / "Agentic Ai") replaced by curated topics; an IRCTC voice demo filed under "Cloud & Data" re-mapped; trailing hashtags removed from displayed video titles; invalid `<time dateTime>` values from RFC 822 dates; missing YouTube statistics no longer shown as 0.
- Fix Lab links: `MCP` returned 404 and `LoRA-Fine-Tuning` contains only a README; the Lab now lists six repositories verified to hold committed code (ADR 0025).
- Replace the render-blocking Google Fonts `@import` with self-hosted `next/font` variables, including in article CSS modules (ADR 0023). Replace the stale "Send a message" call to action.
- Tests: 26 unit tests (13 existing, 7 view-counter, 6 feed). The navigation browser test covers the mobile menu and a header of at most 80 px on phones. The Redis integration test covers view counters with real Lua. No packages added; `npm audit`: 1 low (dev-only `minimatch` via `@typescript-eslint`), no High/Critical.

## 2026-12-16 — Skydive visual review
- Adopt “From AI assistants to AI operators” with a shorter visual reading path based on the author’s supplied outline.
- Replace the scrolling comparison table with two workflow tracks and an attributed proportional task-time chart.
- Replace the duplicate client explorer/category notes with a visible seven-row table naming 14 verified software examples and official links; keep category-level exposure distinct from individual company risk. Add compact feature, opportunity, response and limitation layouts.
- Add five animated fictional task windows with cursor movement, four steps each, pause/play/manual advance, reduced-motion stills and offscreen/background pause. Preserve official sources/images and no-JavaScript access.

## 2026-12-15 — Skydive launch article
- Add sourced native Skydive coverage with features, access, limitations, vendor benchmark caveats and editorial startup/industry analysis.
- Add an accessible startup exposure explorer, full no-JavaScript category notes, official local artwork and icon screenshot with provenance.
- Register the article for home/writing/sitemap discovery and social previews; document the implementation in ADR 0016 and the saved plan.

## Profile-photo browser icon
- Use the existing square profile photo as the site-wide browser-tab favicon and Apple touch icon through root metadata.

## Home navigation visibility
- Fix Home sections remaining invisible after client navigation/back: reinitialize reveal observation per pathname, discover streamed content and clear pending animation state on cleanup.
- Make content visible by default, preserving no-JavaScript/reduced-motion access. Browser reproduction measured opacity 0 on a section at viewport top 201px before the fix; add desktop/mobile navigation and header checks.

## Opaque sticky header
- Replace the translucent header background with solid white and remove backdrop filters so scrolling article text cannot show through navigation. Sticky positioning, border and shadow are retained.

## Reactions-only release (email deferred)
- Hide floating messaging, article questions and the contact form at the user's request; retain reactions, owner totals and external contact links.
- Disable POST `/api/contact` unconditionally with 410, including when old email settings exist. Remove email/inbox claims from the current UI and setup guide.
- Replace obsolete mail-flow tests with a disabled-endpoint regression; update browser checks to verify absent forms and continued clarification voting. Record the reversal in ADR 0012.

## Vercel Redis configuration compatibility
- Accept integration-generated `KV_REST_API_URL` / `KV_REST_API_TOKEN` directly for reactions, owner totals and distributed limits, retaining explicit UPSTASH-pair precedence.
- Reject incomplete configuration without mixing credentials or falling back to per-instance messaging limits. Added configuration regression coverage and ADR 0011; no secrets inspected or duplicated.

## 2026-12-05 (visitor engagement and verified projects)
### Follow-up verification
- Added a Host-aware origin-validation regression after real HTTP testing measured a legitimate reaction request returning 403 instead of 200. Cross-origin requests remain rejected.
- Added an opt-in integration runner using a real disposable Redis, the actual Lua scripts and built Next HTTP handlers, with optional isolated headless Chrome checks. Mail is disabled and existing Redis data is never deleted by the runner.
- Unit coverage is now 15 tests; temporary Playwright Core tooling is kept outside the repository and its npm audit reported zero vulnerabilities. See ADR 0010 for test design and operational limits.
### Added
- Helpful / Needs clarification reactions on registered native articles, with atomic shared Redis counters, expiring browser preferences, honest unavailable states and private article questions.
- Floating Message Bhaiya modal, optional reply email, message categories, canonical article context, and a token-protected noindex owner reaction summary.
- Request/body/origin guards, expiring shared rate limits, bounded existing-contact fallback when Redis is unconfigured, and 14 route tests using simulated provider transports.
- Setup/release guidance, saved plan, ADRs 0008–0009, and repository operating instructions. Production services and browser checks require separate verification.
### Changed
- Home and Projects share six verified source-backed listings, prioritizing implemented applications/demos and labelling learning/prototype work.
- Removed SQL MCP Server, Knowledge Graph RAG and Reasoning Model From Scratch website listings after measuring README-only committed trees; no GitHub repositories deleted.
- Contact forms retain drafts on failure and offer LinkedIn; name/email are optional and success follows provider acceptance.

## 2026-12-05 (six pillars article)
### Added
- Native `/writing/six-pillars-of-ai-engineering` article with ten accessible SVG diagrams, the illustrative TripMate example, tables, glossary, reading roadmap and checked references.
- Author, canonical, social and BlogPosting metadata; local thumbnail and registry entry for the home, blog and sitemap.
- Article-scoped styles with keyboard-accessible scrolling diagrams and tables, both README updates, implementation plan and ADR 0007.
### Changed
- Widened the Six Pillars article from 820px to the site’s 1160px desktop container to reduce empty side margins, retaining compact mobile gutters.
- Adapted the supplied draft’s model-dependent prompting advice, qualified memory and performance claims, and removed one unverifiable reference.

## 2026-12-01 (enterprise MCP visuals)
### Added
- Prominent direct-tools/MCP comparison and a selectable system map connecting three agents, host-side MCP clients, domain MCP servers and ERP/CRM/ticketing APIs, including reuse by an independent application.
- Separate desktop/mobile map layouts, SVG accessibility descriptions, selected-route explanations and a provider portability diagram.
- Model-switching discussion with official OpenAI, Claude and Gemini references: provider adapters can vary while the business function stays shared; MCP does not erase model-specific requirements.
- Updated article navigation, modification metadata, authoring guidance, implementation plan and ADR 0005.

## 2026-11-29 (native MCP guide)
### Added
- Native article at `/writing/mcp-vs-tool-calling`: direct tools versus MCP for enterprise agent applications, with a route explorer, request trace, invoice workflow, comparison table, decision helper and official references.
- Local article registry, vector thumbnail, canonical and social metadata, and automatic article inclusion in the sitemap.
- Authoring guidance in the READMEs and AGENTS.md, implementation plan and ADR 0004.
### Changed
- Home and blog listings combine native articles with Medium RSS posts, newest first; native articles stay listed if the feed is unavailable.
- Local media cards open in the current tab; external media retain their existing new-tab behavior.

## 2026-11-29 (header and icons)
### Changed
- Header is now a full-width, sticky, frosted-glass bar; the "BS" badge is replaced by a small round profile photo; nav links get a hover underline.
### Added
- Inline SVG icons for GitHub, LinkedIn, Hugging Face and YouTube in the home social row, footer, header button, YouTube page and contact page; a YouTube link added to the home social row.

## 2026-11-29 (update)
### Changed
- Email address removed from the site (footer, home, contact page, site links); visitors reach the owner via the contact form or LinkedIn. The footer links to /contact instead.
### Added
- Animated background (drifting gradient orbs and moving grid), fade-up page entrances, scroll-reveal sections, floating hero profile, shimmering name, hover zoom on card images. All animation is disabled under `prefers-reduced-motion`.

## 2026-11-29
### Added
- Image-rich card redesign: certification cards with badge images, YouTube video cards with thumbnails and category filter (`/youtube`), blog cards linking to posts (`/writing`).
- Contact page (`/contact`) with a form that emails the owner via Resend, plus direct email and LinkedIn links.
- YouTube and Medium RSS feeds read server-side (revalidated hourly); videos and posts are auto-categorised.
- Local profile photo and certification images under `website/public/`.
### Changed
- Canonical site URL is now `https://www.bhaiyasingh.com`.
- Navigation adds YouTube and Contact; Writing renamed Blog.
- Home page shows latest videos and posts and a contact call to action.
- Role shown as Lead AI Engineer @ Nagarro, Dubai.
### Fixed
- Undefined `gradient-text` class on projects and lab pages.
