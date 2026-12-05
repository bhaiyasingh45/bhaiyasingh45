# Visitor engagement and verified projects

## Scope
Implement the approved first release: persistent reactions on native articles, private article questions with optional reply email, and a floating message entry point for questions, collaborations and project enquiries. Audit public GitHub repositories and replace empty or invalid project listings on both home and Projects. Do not delete repositories, commit, push or deploy.

## Design
Reuse the site's DM Sans / Manrope typography and existing tokens: page #f6f8fc, white #ffffff, ink #172033, body #46536a, blue #245eea, line #dfe6f0. Article feedback is a quiet, left-aligned section after each native article. The one persistent affordance is a blue Message Bhaiya launcher opening a native accessible dialog; no automatic opening or decorative animation. On mobile the dialog fits the viewport and scrolls. Labels describe private messages and optional replies explicitly.

Article → reactions / private question
Any page → Message Bhaiya → category + message + optional reply email
Owner → protected engagement summary + existing email inbox

Review: the site already has enough ornamental motion and cards. Keep these additions functional, with native buttons, visible focus, status announcements and no new animation. Preserve server-rendered article content.

## Implementation
1. Inspect existing contact flow and repository state; preserve pre-existing edits.
2. Audit public repositories including commits and actual content; centralize curated project metadata with audit evidence.
3. Add a small server-only Upstash Redis REST adapter without new dependencies. Use atomic reaction updates and shared expiring abuse limits; anonymous first-party cookie is a best-effort browser identifier, not proof of identity.
4. Reuse Resend for private questions and messages. Validate article identifiers, types, payload sizes, origin and optional email; never send message content or email to analytics.
5. Add article feedback via a shared writing layout and message dialog via root layout. Add owner-only reaction summary, protected with a server-side environment token; never expose it in public metadata.
6. Update root/website READMEs, AGENTS, changelog and ADRs. Document external setup and explicit unconfigured states.
7. Run lint, build, meaningful API/Redis integration checks and browser checks for keyboard/mobile/error states.

## External setup
Production needs Upstash Redis REST configuration for reactions/shared rate limiting and the existing Resend configuration for email. No credentials will be read or created in tracked files. Provisioning and live delivery must be verified before claiming these services work in production.

## Continuation: close verification gaps
Follow-up configuration screenshot: support the observed integration-managed `KV_REST_API_URL` / `KV_REST_API_TOKEN` pair alongside the original UPSTASH pair, without copying secret values. Keep selection paired and use the same configuration for shared limits; test precedence and incomplete configuration. See ADR 0011.

Compatibility change completed: 18/18 unit tests, lint, production build and whitespace checks pass. The new tests exercise generated KV REST requests/shared limits, explicit-pair precedence and incomplete-pair failure. Existing real-Redis/browser evidence predates this environment-name-only change; hosted integration remains unverified until deployment. No credential values read, no package changes, no commit/push/deployment.

The user requested continuation after the initial implementation. Recheck available browser/deployment connections, then use isolated local test infrastructure where available to exercise the actual Redis script and browser flows. Do not access the person's browser profile or credential files, publish, commit, push or delete repositories. Audit any temporary npm test tooling immediately after installation. Update validation evidence and fix reproducible issues, with corresponding README/changelog/ADR notes. Workspace discovery reports the Vercel connector disabled by admin; no connected browsers are present. Production provisioning/delivery remains separate from local verification.

## Validation
- Implemented first release: article feedback through the shared writing layout, private questions, optional reply email, categorized floating messages, owner reaction summary and shared project catalogue. Added setup documentation and ADRs 0008–0009; updated AGENTS and both READMEs/changelog.
- Audited 75 public repository entries and ten candidate committed trees. Removed three README-only listings, selected six source-backed repositories and checked their public READMEs. No GitHub mutations or credential-file reads.
- `npm test`: 15/15 pass using real route handlers with mocked provider transports/cookie context, including the subsequent HTTP Host/origin regression. Covers body/origin/type guards, invalid article/category/reaction, unavailable/provider-error states, browser identity/options, atomic REST command arguments, rate limits, optional email, article context, escaping and owner authentication. This unit suite does not execute Lua or send actual email; see the separate integration results below.
- `npm run lint`: passes. Initial test-file CommonJS import errors were resolved by using an ESM test file rather than disabling lint rules.
- `npm run build`: passes; 18 pages generated, native article prose remains prerendered and the three APIs are dynamic. No website dependencies added. Follow-up browser tooling was installed in a temporary folder and audited separately (zero vulnerabilities).
- Built server HTTP smoke checks: `/`, `/projects`, `/contact`, both native articles, `/writing`, `/engagement` and `/sitemap.xml` all return 200. Parsed rendered HTML confirms expected feedback controls only on articles, floating launcher, unique element IDs, all selected GitHub links, absence of excluded links, owner noindex and owner exclusion from sitemap.
- Connected-browser discovery returned no available browser. Follow-up verification used a fresh isolated headless Chrome profile with local-only network routing; see the completed checks below.
- External-service provisioning, hosted Upstash connectivity, actual inbox delivery and production analytics enablement remain pending. Local real Redis and browser verification are complete as described below. See `docs/visitor-engagement-setup.md`. No commit, push or deployment performed.
- Existing repository-ignore work (`.gitignore`, ADR 0006 and its plan) and pre-existing `website/next-env.d.ts` / `website/tsconfig.json` changes were left untouched. Existing README/changelog/article work was preserved; another session committed the six-pillars article during this task, so its initial working-tree entries naturally disappeared from status.

## Follow-up integration results
- Vercel connector discovery reports `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`. The CLI is not installed. No authenticated Vercel/Upstash configuration was accessed and no secrets were requested or read.
- Temporary Playwright Core 1.65.2 was installed under `/tmp/bhaiya-engagement-qa`; `npm audit` reported zero vulnerabilities. The repository gains no Playwright dependency. Disposable official Redis 8 Alpine containers were bound only to loopback. The test runner refuses nonempty databases and never deletes keys.
- The first real HTTP write measured **403 instead of 200** due to Next's internal hostname differing from the HTTP Host. Fixed origin validation to use the actual Host and URL scheme while retaining rejection of unrelated/internal-host origins. Added a unit regression and documented the measured failure in ADR 0010, both READMEs, AGENTS and CHANGELOG. All 15 unit tests, lint and the rebuilt app passed after the fix.
- Actual Redis Lua and built Next HTTP integration pass: repeated writes do not double count; switching/removing updates the correct totals; 16 concurrent duplicate votes produce one vote; distinct browser cookies vote independently; reload preserves selection/counts; unauthorized owner access fails and authorized totals match.
- Isolated Chrome checks pass: real reaction click/reload, clarification disclosure, private-question failure with draft retention, modal Tab/Escape/focus return, owner token clearing and summary loading, six Projects entries, 375px viewport without horizontal article overflow, mobile dialog fit and project-enquiry failure state. No page runtime errors observed. Mail settings were explicitly empty, so no test email was sent.
- Native Chrome may temporarily move focus to browser chrome at the document boundary; the test checks that background page controls never receive focus, that the dialog remains modal, and that Tab returns inside. No custom focus trap was added.
- Local screenshots are in `/tmp/bhaiya-engagement-qa/screenshots/`; finite entrance animations are finished for capture rather than mistaken for missing project text. Hosted service setup and actual email delivery remain separate release checks.
- Final screenshot review confirms six readable desktop project entries, the mobile feedback controls and the scrollable mobile message failure state. Final integration run, lint and whitespace checks passed. Test Next/bridge/browser processes exited and the disposable Redis container was stopped/removed; only temporary tooling/screenshots remain under `/tmp`.
