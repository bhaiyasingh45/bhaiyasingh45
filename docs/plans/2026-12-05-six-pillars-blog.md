# Six pillars of AI engineering article

## Plan
1. Review the supplied HTML, existing article conventions and its references.
2. Adapt the complete article to a server-rendered Next.js page at `/writing/six-pillars-of-ai-engineering`, retaining the ten original diagrams, TripMate example, tables and glossary.
3. Replace author placeholders, align canonical/social/structured metadata with the native route, register the article and add a local thumbnail.
4. Qualify model-dependent advice and illustrative outcomes, check citations, provide readable mobile diagrams and update both READMEs, changelog and ADR.
5. Run lint/build and check the rendered article, navigation, discovery and mobile layout. Commit/push only after the user explicitly names the branch; exclude pre-existing work.

## Initial state
Branch: `main`. Pre-existing changes: README.md, CHANGELOG.md, website/README.md, website/next-env.d.ts, website/tsconfig.json; untracked .gitignore, docs/adr/0006-repository-wide-ignore-rules.md and docs/plans/2026-12-01-repository-ignore-rules.md. Preserve all of them; stage only this task's documentation hunks if committing is authorized.

## Content review
- Preserve the supplied publication date of 3 December 2026; use 5 December for the revision date.
- Retain source references confirmed against their publishers; remove the Analytics Vidhya citation whose page could not be verified.
- Replace universal step-by-step prompting advice with model-specific guidance linked to OpenAI's reasoning best practices.
- Frame six pillars as an editorial learning framework, rather than a required industry taxonomy or deployment sequence. Label TripMate and its expected outcomes as illustrative.

## Validation
- `npm run lint`: passed.
- `npm run build`: passed; the new route is statically prerendered.
- Generated HTML checks passed: author and canonical, BlogPosting JSON-LD, one article heading, ten figures with accessible SVG descriptions, three semantic tables, unique IDs and valid contents anchors.
- Generated home/blog pages link to the native article; sitemap includes its canonical URL.
- Connected-browser inventory was empty. Used an isolated local Chromium headless process against the production preview for rendering checks, without accessing a personal browser profile.
- At 1440px, 390px and 320px: no page-wide horizontal overflow, all ten diagrams present, no SVG text extending outside its viewBox, focusable diagram regions and working contents navigation.
- Keyboard Right Arrow scrolls diagrams on both phone widths. Reduced-motion rendering was enabled for the browser checks. Desktop and mobile screenshots were visually reviewed.
- Measured and corrected a mobile contents-link failure: the sticky header grows from about 182px at 390px to 235px at 320px. A 145px anchor offset hid headings, and 220px was still too small at 320px. Final offsets of 220px and 280px put headings below the header; browser assertions passed at all three widths. See ADR 0007.
- `git diff --check`: passed. No dependencies were installed or added.
- Local production preview: `http://127.0.0.1:3007/writing/six-pillars-of-ai-engineering`.
- Delivery authorized: the user requested a new branch, then explicitly requested merging it into `main`. Use `blog/six-pillars-ai-engineering`, commit only article changes, push that branch, merge into `main` and push `main`. Unrelated work remains uncommitted. Remote `main` matched local `main` when checked before delivery. Concurrent visitor-engagement work appeared during delivery, so verify and merge in an isolated worktree.

## Desktop width follow-up
- User review: the 820px article cap leaves too much empty space on both sides.
- Change: use the site’s existing 1160px maximum container with 28px minimum desktop gutters. Preserve the phone-width layout, scrolling diagrams and contents-link offsets.
- Update both READMEs, the changelog and ADR 0007, then check the build and desktop/mobile rendering.
- Validation: production build and `git diff --check` passed. Browser checks measured the article at 1160px on a 1440px desktop, 366px on a 390px phone and 296px on a 320px phone. No page overflow; diagrams, keyboard scrolling and contents-link offsets passed. Reviewed the updated desktop screenshot.
