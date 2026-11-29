# ADR 0001: Resend for the contact form
**Context:** Visitors need to message the owner; the site is static on Vercel with no backend.
**Decision:** A Next.js API route (`/api/contact`) validates input (honeypot, length checks, in-memory rate limit) and sends email through Resend.
**Alternatives:** Formspree (third-party endpoint), mailto only (no delivery without a mail client).
**Consequences:** Needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in Vercel. Default sender is Resend's onboarding address until a domain is verified. The rate limit is per serverless instance, so it is best-effort.
