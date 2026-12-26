# Visitor engagement setup — likes and view counters

The current release includes a Like and a view count on every page (ADR 0030), "Needs clarification" on native articles, anonymous eye-icon view counters (ADR 0021), an owner dashboard and verified project listings. The user chose to hide questions and messaging for now. There is no active website inbox or email delivery. Contact offers LinkedIn, GitHub, YouTube, Hugging Face and Medium links.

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

Visitors can like any page and select again to remove the like. Articles also offer Needs clarification; a browser holds one of the two. Both only record a reaction; no question form opens. Reaction updates are atomic. Opening a page sets no cookie. The first reaction sets a first-party HttpOnly cookie; it and the preference for that page last up to 180 days; production cookies are Secure and SameSite=Lax. Totals are lifetime reactions, not verified unique readers, and cookie deletion/devices/expiry can allow another reaction. No identities or messages are stored.

Open `/engagement` and enter the owner token for the owner dashboard: page views, approximate visitors, daily views for the last 30 days, Medium opens, and one table with the views, likes and clarification requests of every page. The field clears after each request and does not persist in browser storage. The API independently requires the token. The page is noindex, absent from navigation/sitemap and not counted. View analytics load separately from reactions, so a view-storage failure cannot hide reaction totals. Vercel Analytics stays installed as a separate dashboard; its production enablement has not been verified.

Likes appear on every page in `trackedPages`, not on Medium posts. Articles use `engagement:article:<slug>:counts` and `:reader:<id>`, other pages `engagement:page:<path>:…`; a like is stored as `helpful`, its earlier name. Article prose remains server rendered. Missing/incomplete Redis configuration hides the Like button instead of inventing counts; only `next dev` without Redis keeps likes in memory. Shared IP-based limits apply to reads (120/minute) and writes (30/minute). Origin validation uses incoming HTTP Host and the URL scheme, retaining cross-origin rejection (ADR 0010).

## View counters

The same Redis database and variables serve the view counters; nothing else needs configuring.

| Key | Content |
| --- | --- |
| `views:pages` | Hash: page path → views |
| `views:total` | Site-wide views |
| `views:daily` | Hash: UTC day → views |
| `views:visitors` | HyperLogLog of keyed visitor hashes (approximate unique visitors, about 0.8% error) |
| `views:opens` | Hash: Medium post id → clicks from this site |
| `views:seen:<visitor>:<target>` | Dedupe key that expires after 30 minutes |

- **Privacy**: no cookies. A visitor is an HMAC-SHA256 of IP address and user agent, keyed with the Redis token and truncated; the raw IP never reaches storage. The footer says so.
- **What counts**: one view per visitor per page per 30 minutes, only for navigation pages and registered native articles. Opens count only Medium posts in the current feed. Crawlers, link previews, monitors, headless browsers and clients without a user agent are answered but never counted.
- **Limits and cost**: 60 writes and 240 reads per minute per IP. A counted view costs two Redis commands (rate limit and record). Batched reads are cached by the CDN for 30 seconds; an uncached read costs two more commands.
- **Failure**: production without Redis returns 503 and every counter stays hidden. Only `next dev` without Redis counts in memory, resetting on restart.
- Counts start at zero on first deployment; there is no back-fill from Vercel Analytics.

## Verification

From `website/`, run `npm test`, `npm run lint` and `npm run build`. Unit coverage includes configuration pairs, validation, failure states, cookies, limits, protected owner totals, the disabled contact endpoint even with email settings present, and view counters (path validation, dedupe arguments, bot exclusion, Medium-only opens, batched reads, production fail-closed, the development memory store and owner view totals). Tests do not access production credentials.

For integration, start a fresh disposable empty loopback Redis, build and run the explicit runner:

```bash
docker run --rm --detach --name bhaiya-engagement-redis-qa --publish 127.0.0.1:16379:6379 redis:8-alpine
npm run build
npm run test:integration
docker stop bhaiya-engagement-redis-qa
```

The runner refuses nonempty Redis and never deletes existing keys. It starts/stops its own Next server and REST bridge with synthetic settings, forwarding actual Lua to local Redis. The bridge accepts only `EVAL`, `HMGET`, `GET`, `HGETALL` and `PFCOUNT`. The view-counter section checks dedupe, the visitor HyperLogLog, bot exclusion, batched reads that drop unknown paths, and owner totals. `TEST_REDIS_PORT` selects a different local port. Optional `TEST_PLAYWRIGHT_MODULE` (absolute Playwright Core index.mjs) and `TEST_CHROME_EXECUTABLE` enable isolated headless browser checks; install/audit test tooling in a temporary directory, not this project. External browser requests are blocked and the person's browser profile is not accessed. Screenshots go to `/tmp/bhaiya-engagement-qa/screenshots/`.

Before release on Vercel, confirm hosted Redis connectivity, persisted reaction selection after reload, switch/removal, protected matching owner totals, absence of message/question forms and POST `/api/contact` returning 410. For view counters, open a page in a normal browser: the footer count rises once, a reload within 30 minutes does not raise it again, and `/engagement` lists the page. No email test is required. Historical message-dialog tests/results describe the earlier implementation and are superseded by this release.
