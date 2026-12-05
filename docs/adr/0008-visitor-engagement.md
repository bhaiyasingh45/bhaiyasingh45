# ADR 0008: Article feedback and private messages

Date: 2026-12-05

## Context
The approved first release needs shared article reactions, private article questions and a floating contact entry point. Next.js, Vercel Analytics and Resend already exist. Article prose must stay server rendered. Production configuration has not been inspected, and no external service has been provisioned.

## Decision
- Use the shared writing layout to append a small client feedback component only for registered native articles. Validate slugs independently on the server. Medium engagement remains separate.
- Use Upstash Redis's documented JSON-array REST API through built-in fetch, with no new dependency. Lua updates counts and browser preferences atomically. Explicit selected state makes repeated writes idempotent; null removes a vote. A random first-party HttpOnly, SameSite=Lax cookie (`bs-reader`, Secure in production) and per-article preferences last up to 180 days. Totals are lifetime reactions, not verified unique readers. Cookie deletion, different devices and preference expiry permit new reactions; totals survive preference expiry.
- A native dialog provides the floating Message Bhaiya form; a native details disclosure contains article questions. Reuse site tokens and typography with visible focus, mobile-safe dimensions and no added animation. Needs clarification opens the private question disclosure.
- Extend the existing Resend contact route with category and validated canonical article context. Name and reply email are optional. Send questions to the existing email inbox; do not create a second message database or newsletter subscription. Do not put message bodies or identity into analytics or Redis. Success means Resend accepted the message, not proof of inbox delivery. Disable form submissions while pending; ambiguous network retries can still duplicate mail.
- Bound request bodies and validate origin, JSON types, message length, category and optional email. Escape HTML and keep provider diagnostics private. Keep the honeypot. Shared Redis limits use HMAC-hashed request IPs: messages 5/10 minutes, reaction writes 30/minute, reads 120/minute. Expiring rate keys contain no raw IP. When Redis is entirely unconfigured, preserve existing messaging with a bounded per-instance memory fallback; that is not a global Vercel quota. Configured Redis failures fail closed. Reactions always require storage and never fabricate counts or save confirmations.
- Add a noindex `/engagement` owner reaction summary and no-store API protected by `ENGAGEMENT_ADMIN_TOKEN`, at least 32 characters, with constant-time digest comparison. Token entry clears after each request; no URL tokens or browser persistence. The page is absent from public navigation/sitemap; authentication protects the API. Messages remain in email, and traffic remains in Vercel Analytics.
- Test real route handlers using the existing TypeScript dependency to transpile modules in memory. Mock provider transports and the Next cookie context; send no actual mail and read no credential files. Production build separately checks TypeScript. The suite does not execute Lua on live Redis or verify inbox delivery.

## Alternatives
Browser/local function counters cannot provide durable shared counts. Postgres plus a multi-user admin inbox adds unnecessary infrastructure for this release. Public GitHub comments, hosted live chat and an AI assistant are follow-ups. Vercel custom events are plan-dependent and do not provide the browser-choice/update semantics required for reactions.

## Consequences
Upstash and existing Resend settings must be configured and verified before release. Counts are approximate engagement, not abuse-proof voting. Keep cookie/preference expiry, atomic scripts, article allowlists and privacy copy consistent. Production Redis execution, actual email arrival and browser checks must be recorded separately from mocked API tests.

## References
- [Upstash REST request/response and atomicity semantics](https://upstash.com/docs/redis/features/restapi)
- [Vercel storage integrations](https://vercel.com/docs/marketplace-storage)
- [Vercel aggregated visitor analytics](https://vercel.com/docs/analytics/privacy-policy)
- [Vercel custom-event availability](https://vercel.com/docs/analytics/quickstart)
