# ADR 0021: Anonymous view counters with an eye icon

Date: 2026-12-19

## Context
The owner wants an eye-icon count for site visits and for each blog post, visible to visitors and to the owner. The site already uses Upstash Redis over REST for reactions (ADR 0008/0011) and deliberately has no contact inbox (ADR 0012). Vercel Web Analytics is installed but does not expose per-page counts to the page itself. Medium offers no API for post statistics, so reads that happen on Medium cannot be counted here.

## Decision
- **Storage**: the existing Redis REST adapter and configuration rules (ADR 0011). Keys: `views:pages` (hash path → count), `views:total`, `views:daily` (hash UTC day → count), `views:visitors` (HyperLogLog), `views:opens` (hash Medium id → count) and short-lived `views:seen:<visitor>:<target>` dedupe keys.
- **Recording** (`POST /api/views`): one atomic Lua script per page view. `SET NX EX 1800` on the dedupe key, then increment the page, total and day and add the visitor to the HyperLogLog. A visitor is an HMAC-SHA256 of IP + user agent keyed with the Redis token, truncated to 32 hex characters. The raw IP is never sent to storage, and no cookie is set.
- **Validation before storage**: paths must be in the navigation or the native-article registry (`trackedPaths`). Outbound "opens" are accepted only for Medium post ids present in the current feed. Requests are origin-checked (ADR 0010) and limited to 60 writes per minute per IP.
- **Automation**: crawlers, link previews, monitors, headless browsers and clients without a user agent are answered with counts but never counted.
- **Reading** (`GET /api/views?paths=…&opens=…`): up to 40 of each per request; unknown entries are dropped. `s-maxage=30, stale-while-revalidate=120` lets the CDN absorb repeat reads. The client batches all counters on a page into one request (`views-store.ts`).
- **Display**: `ViewCount` (eye icon) on media cards, native-article bylines and the YouTube/blog grids; `SiteStats` (views and visitors) in the home hero and footer. When storage is unavailable the counters are hidden, never shown as zero. A per-item counter whose value is 0 is also hidden: a row of "0 opens" on Medium cards tells a visitor nothing, and `/engagement` keeps every total for the owner. Nouns agree with the number ("1 view", "2 views").
- **Client merges only raise counts**: the store keeps the larger of the current and incoming value. A cached read (the CDN for up to 30 s, or the browser in local development, which honours `stale-while-revalidate` that Vercel strips in production) can finish after a fresh POST. Before this rule, it overwrote the just-recorded count with an older, lower one.
- **Failure policy**: production without Redis returns 503 and shows nothing. Only `next dev` without Redis uses an in-memory store, so the counters can be reviewed locally.
- **Owner view**: `/engagement` (token-protected, noindex) now shows total views, approximate visitors, the last 30 days, views per page, Medium opens and the existing reactions. View analytics load separately, so a view-storage failure cannot hide reactions.
- **YouTube** counts on video cards are YouTube's own public view/like counts from the channel RSS, not site counters.

## Alternatives
- **Third-party hit counters**: extra script, third-party cookies or tracking; rejected.
- **Cookie-based unique visitors**: needs consent handling; the keyed hash plus a 30-minute window is enough for a personal site.
- **Reading Vercel Analytics**: no supported per-page read API for the page itself.
- **Counting Medium reads**: impossible without a Medium API; "opens" counts clicks from this site and is labelled that way.

## Consequences
- Each counted view costs two Redis commands (rate limit plus record) and each uncached batch read two more. Counts start at zero on deployment, with no back-fill.
- Visitors are approximate (HyperLogLog, about 0.8% standard error). Someone spoofing a browser user agent can still add views, bounded by the rate limit and the dedupe window.
- The footer states the policy: "View counts are anonymous: no cookies, no stored IP addresses."
- Verified with unit tests (`tests/views.test.mjs`) and against real Redis Lua in `npm run test:integration` (dedupe, HyperLogLog, bot exclusion, batched reads, owner totals).
