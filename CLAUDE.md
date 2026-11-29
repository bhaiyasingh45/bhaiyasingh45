# Project notes

- `website/` is a Next.js 16 App Router site deployed to Vercel (Root Directory `website`) at https://www.bhaiyasingh.com. The repo root also holds the GitHub profile README.
- Owner role: Lead AI Engineer @ Nagarro, Dubai.
- Content sources: `app/lib/certifications.ts` (hand-maintained), YouTube channel RSS and Medium RSS via `app/lib/feed.ts` (revalidate 3600s, no API keys). Feed failures render an empty-state message, never an error.
- Contact form: `app/api/contact/route.ts` sends mail with Resend. Env var names only: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, optional `CONTACT_FROM_EMAIL`. Never read or commit secret files; the example file in `website/` holds placeholders.
- Decisions are recorded in `docs/adr/`; plans in `docs/plans/`.
- Update README.md and CHANGELOG.md with every change.
