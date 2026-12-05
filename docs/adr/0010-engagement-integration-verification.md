# ADR 0010: Real Redis and isolated-browser engagement checks

Date: 2026-12-05

## Context
The initial 14 mocked route tests passed, but did not exercise Next's real HTTP request construction or execute Lua. During the follow-up integration run, the very first legitimate same-origin reaction POST returned **403 instead of 200**. Next's internal `request.url` hostname differed from the browser-facing HTTP Host (`localhost` versus `127.0.0.1`). Comparing Origin only to the internal URL therefore rejected a genuine same-origin form. Live Vercel configuration remains inaccessible: its connector is disabled by workspace policy, the CLI is not installed, and no browser session is connected.

## Decision
Use the incoming HTTP Host with the request URL scheme to determine the destination for Origin validation. Keep the URL-host fallback for standard Request objects without a Host header. Do not trust arbitrary forwarded-host values or remove origin validation. Add a regression test proving that the actual Host origin is accepted and both an unrelated origin and the conflicting internal-host origin are rejected.

Add opt-in `npm run test:integration` using a disposable empty Redis instance on loopback. A small local HTTP bridge forwards the app's actual REST commands and Lua directly to Redis; it does not emulate reaction semantics. Start the built Next server with explicit fixture Redis/owner values and empty mail configuration, never production credentials. Reject nonempty Redis rather than deleting existing keys. Verify retries, switch/removal, concurrent duplicate writes, independent browser identities, reload persistence and authenticated summary totals.

Support optional Playwright Core and a local Chrome executable through test-only environment variables. Use a fresh headless browser profile, isolated contexts and local-only network routing; never attach to the person's browser profile or inspect their stored sessions. Browser checks cover real reaction UI, clarification disclosure, failure draft retention, modal keyboard/focus behaviour, owner access, mobile geometry and project entries. Tooling is installed outside the repository in a temporary folder and audited immediately. The initial temporary Playwright Core installation (1.65.2) reported zero npm audit vulnerabilities. No production/test runtime dependency is added to the website manifest for browser QA.

## Alternatives
Repeating mocked tests or static HTML checks cannot catch the measured hostname failure or validate actual Redis script behaviour. Relaxing all Origin checks would remove the intended browser boundary. Production credentials, real email sends and accessing the person's signed-in browser are unnecessary for these local checks.

## Consequences
Run fast unit tests by default; the integration check is explicit and requires a fresh disposable Redis plus a production build. Browser QA is optional for running backend integration, but should be included before release when local tooling is available. Local success verifies the code paths, not hosted Upstash connectivity, production proxy behaviour, verified Resend sender configuration or actual inbox arrival. Keep those external checks visible in release notes.

## Validation
15 unit tests, lint and production build pass after the origin fix. Integration passes against actual Redis 8 Alpine, including 16 concurrent idempotent writes, switch/removal, independent browser identities, persisted reloads and protected totals. Isolated Chrome verifies the reaction UI, draft retention on mail failure, owner access/token clearing and 375px modal/article geometry, with no page runtime errors. Native-dialog tab tests allow browser chrome at the document boundary while rejecting focus on underlying page controls and requiring Tab to return to the modal. Screenshots finish finite entrance animations so transient opacity is not misreported as missing content. No test email was sent.
