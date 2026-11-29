# ADR 0003: Local certification images
**Context:** Badge images already exist in `/images` for all seven credentials.
**Decision:** Copy them to `website/public/certs/` and serve with `next/image`; the avatar is stored as `website/public/bhaiya.png` instead of hot-linking GitHub.
**Alternatives:** Download fresh badges from issuers (may be blocked or low quality).
**Consequences:** No external dependency for images; badges must be replaced manually if they change.
