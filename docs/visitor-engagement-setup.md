# Visitor engagement setup — reactions-only release

The current release includes Helpful / Needs clarification reactions on native articles, an owner reaction summary and verified project listings. The user chose to hide questions and messaging for now. There is no active website inbox or email delivery. Contact offers LinkedIn, GitHub and YouTube links.

## Vercel configuration

| Variable | Purpose |
| --- | --- |
| `KV_REST_API_URL` | Integration-created Upstash Redis REST HTTPS endpoint |
| `KV_REST_API_TOKEN` | Integration-created write-capable REST token |
| `ENGAGEMENT_ADMIN_TOKEN` | Random owner secret of at least 32 characters |

Keep existing integration-managed variables as they are. No additional UPSTASH variables are needed when the KV pair is present. The explicit `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` pair is supported for other setups and takes precedence when either of those values is set; keep pairs complete. Never mix pairs, use a read-only token, or use TCP `KV_URL`/`REDIS_URL` with this REST adapter. No `NEXT_PUBLIC` secrets.

No Resend API key, sender, recipient or domain verification is needed. Even if old email variables remain, POST `/api/contact` returns 410 without reading the submission or contacting a provider. Dormant form components and the existing Resend package are not rendered/used. Restoring messaging requires a separate requested change (ADR 0012).

Set variables for the intended Vercel environment. Use separate databases for preview and production to isolate test votes; keys are not deployment-namespaced. Configuration does not publish local code: the updated code still needs to be deployed. No commit/push/deployment is performed automatically.

## Visitor and owner experience

Readers can select Helpful or Needs clarification, switch reactions or select again to remove one. Both choices only record a reaction; no question form opens. Reaction updates are atomic. A first-party HttpOnly cookie and per-article preference last up to 180 days; production cookies are Secure and SameSite=Lax. Totals are lifetime reactions, not verified unique readers, and cookie deletion/devices/expiry can allow another reaction. No identities or messages are stored.

Open `/engagement` and enter the owner token for saved article totals. The field clears after each request and does not persist in browser storage. The API independently requires the token. The page is noindex and absent from navigation/sitemap. Traffic statistics remain in the existing Vercel Analytics dashboard; production enablement has not been verified.

Reactions appear only on registered native articles, not Medium or the blog index. Article prose remains server rendered. Missing/incomplete Redis configuration produces an unavailable state, not invented counts. Shared IP-based limits apply to reads (120/minute) and writes (30/minute). Origin validation uses incoming HTTP Host and the URL scheme, retaining cross-origin rejection (ADR 0010).

## Verification

From `website/`, run `npm test`, `npm run lint` and `npm run build`. Unit coverage includes configuration pairs, validation, failure states, cookies, limits, protected owner totals and the disabled contact endpoint even with email settings present. Tests do not access production credentials.

For integration, start a fresh disposable empty loopback Redis, build and run the explicit runner:

```bash
docker run --rm --detach --name bhaiya-engagement-redis-qa --publish 127.0.0.1:16379:6379 redis:8-alpine
npm run build
npm run test:integration
docker stop bhaiya-engagement-redis-qa
```

The runner refuses nonempty Redis and never deletes existing keys. It starts/stops its own Next server and REST bridge with synthetic settings, forwarding actual Lua to local Redis. `TEST_REDIS_PORT` selects a different local port. Optional `TEST_PLAYWRIGHT_MODULE` (absolute Playwright Core index.mjs) and `TEST_CHROME_EXECUTABLE` enable isolated headless browser checks; install/audit test tooling in a temporary directory, not this project. External browser requests are blocked and the person's browser profile is not accessed. Screenshots go to `/tmp/bhaiya-engagement-qa/screenshots/`.

Before release on Vercel, confirm hosted Redis connectivity, persisted reaction selection after reload, switch/removal, protected matching owner totals, absence of message/question forms and POST `/api/contact` returning 410. No email test is required. Historical message-dialog tests/results describe the earlier implementation and are superseded by this release.
