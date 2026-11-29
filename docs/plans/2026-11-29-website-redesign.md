# Plan: Redesign bhaiyasingh.com (card-based, images, YouTube, Blog, Contact)

## Context
The site (`website/`, Next.js 16 App Router, plain CSS, Vercel) is text-only and looks plain: no local images, certifications page has no images, `/writing` is a placeholder, there is no YouTube section and no way to contact the owner except a footer mailto. Goal: an image-rich, card-based redesign where visitors can browse certifications (with badge images), YouTube videos (thumbnails, segregated by category), blog posts (thumbnails linking to the post), and reach the owner via a contact form (email delivered to inbox), direct email, or LinkedIn.

Decisions (confirmed with user): Resend + Next.js API route for the form; YouTube and Medium RSS auto-fetch; reuse the 7 cert images already in `/images`.

"Connector" answer: no MCP connector is needed. Runtime integrations are (1) Resend (email), (2) YouTube channel RSS (`https://www.youtube.com/feeds/videos.xml?channel_id=UCqNDrttqajD59JbHwVVmaUw`, no key), (3) Medium RSS (`https://medium.com/feed/@bhaiyasingh45`, no key). Resend needs the user to create an account/API key.

## Changes (all under `website/` unless noted)

1. **Assets**: copy the 7 cert images from `/images` into `website/public/certs/` (rename to clean slugs, e.g. `az-900.png`); download the GitHub avatar into `website/public/bhaiya.jpg` and use `next/image` (replace hotlink); add favicon. Use `next/image` with `remotePatterns` for `i.ytimg.com` and Medium CDN images in `next.config.ts`.
2. **Data layer** `app/lib/`: `certifications.ts` (move the array from `certifications/page.tsx`, add `image`, `category`), `youtube.ts` (fetch+parse RSS with `revalidate: 3600`, graceful empty fallback), `medium.ts` (parse RSS, extract first `<img>` for thumbnail, categories from `<category>` tags), `categorize.ts` (keyword→category map for videos, e.g. Agentic AI, RAG, LLMs, Tutorials; "Other" fallback).
3. **Shared components** `app/components/`: `Card` (image + title + meta + link), `CategoryFilter` (client component, pill tabs filtering cards), `SectionHeader`, `ContactCTA`.
4. **Pages**:
   - `/` – redesigned hero, featured cert cards with images, latest 3 videos, latest 3 blog posts, contact CTA.
   - `/certifications` – image card grid; click opens credential link; AWS card keeps "link to be added" note.
   - `/youtube` (new) – category-filtered grid of video cards (thumbnail, title, date) linking to YouTube; channel subscribe button.
   - `/writing` → blog listing from Medium RSS with thumbnails, tag filter, cards link out to the post.
   - `/contact` (new) – form (name, email, message, honeypot), plus email and LinkedIn buttons.
   - Update nav (add YouTube, Contact), footer, `sitemap.ts`; fix undefined `gradient-text` class; add Nagarro role to about to match root README.
5. **Contact backend**: `app/api/contact/route.ts` – validate input, honeypot + basic rate limit, send via `resend` to owner's email from env `CONTACT_TO_EMAIL`, key `RESEND_API_KEY`. Add `website/.env.example` with placeholder names only (no `.env` read or committed).
6. **Styling**: extend `globals.css` with card grid, image card, filter pill, form styles; keep light theme tokens, responsive breakpoints, reduced-motion.

## Docs (same change set, per global rules)
- Update `website/README.md` and root `README.md` (site section), create `CHANGELOG.md` at repo root, create `CLAUDE.md` (new feeds/API route/env vars), save this plan to `docs/plans/2026-11-29-website-redesign.md`, ADRs in `docs/adr/` (0001 Resend for contact, 0002 RSS feeds for YouTube/blog, 0003 local cert images).
- Commits: none unless the user explicitly asks and names a branch; when asked, many small single-line commits, no Co-Authored-By/AI mention.

## Verification
- `cd website && npm install resend && npm audit` (no High/Critical may remain); run `pip-audit`/`npm audit` on any package installed, added or upgraded.
- `npm run lint && npm run build`; `npm run dev` and check every route at desktop/mobile widths.
- Confirm YouTube/blog cards render thumbnails and links open correct URLs; category filter works; RSS failure shows graceful empty state.
- Contact form: submit with `RESEND_API_KEY` set in `.env.local` (user-provided) and confirm email arrives; confirm validation and honeypot behaviour.
- Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in Vercel project env vars before deploy.
