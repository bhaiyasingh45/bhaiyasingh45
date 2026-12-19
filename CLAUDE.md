# Project notes

- `website/` is a Next.js 16 App Router site deployed to Vercel (Root Directory `website`) at https://www.bhaiyasingh.com. The repo root also holds the GitHub profile README.
- Owner role: Lead AI Engineer @ Nagarro, Dubai.
- Content sources: `app/lib/certifications.ts` (hand-maintained), YouTube channel RSS and Medium RSS via `app/lib/feed.ts` (revalidate 3600s, no API keys). Feed failures render an empty-state message, never an error. Feed dates are stored as ISO strings and formatted in UTC (ADR 0024).
- Shared content modules: `app/lib/site.ts` (navigation, profile links, socials, focus topics, `toolbox`), `app/lib/projects.ts`, `app/lib/lab.ts`, `app/lib/articles.ts`. Pages, the ⌘K command palette and the home terminal all read these, so update content there, not in page copies.
- Design (2026-12-19 redesign, ADRs 0020 and 0027): "neural interface" design, light (white) theme by default at the owner's request, with a persisted dark toggle. Tokens live in `app/globals.css`, and native articles keep their light design on the reading surface. Measure contrast when changing tokens: a dark theme was rejected once for low contrast (commit 0327ac0).
- Mobile navigation collapses behind a menu button below 1080 px; the header stays sticky and opaque (ADRs 0013, 0026).
- View counters (ADR 0021): `app/lib/views.ts` and `app/api/views/route.ts` store anonymous counts in the same Upstash Redis as article reactions. Env var names only: `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` pair). `ENGAGEMENT_ADMIN_TOKEN` protects the owner dashboard `/engagement`. No cookies, no stored IP addresses. Production without Redis hides the counters; `next dev` without Redis counts in memory.
- Contact: external profile links only (LinkedIn, GitHub, YouTube, Hugging Face, Medium). There is no form, inbox or email delivery; POST `/api/contact` returns 410 (ADR 0012). Never read or commit secret files; the example file in `website/` holds placeholders.
- Decisions are recorded in `docs/adr/`; plans in `docs/plans/`.
- Update README.md and CHANGELOG.md with every change.
