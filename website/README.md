# bhaiyasingh.com

Personal portfolio and publishing hub for Bhaiya Singh.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Plain CSS
- Vercel deployment
- Resend (contact form email)

## Pages

Home, About, Projects, Certifications (image cards), YouTube (thumbnails, category filter), Blog (`/writing`, Medium posts), AI Lab, Contact.

## Local development

Requirements: Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy on Vercel

1. Import the GitHub repository `bhaiyasingh45/bhaiyasingh45`.
2. In Vercel's project setup, set **Root Directory** to `website`.
3. Keep the framework preset as **Next.js**.
4. Deploy.
5. Add `www.bhaiyasingh.com` (primary) and `bhaiyasingh.com` under Project → Settings → Domains.
6. Copy the exact DNS records Vercel displays into Hostinger's DNS editor.

Do not replace existing DNS records until Vercel tells you which records to add or change.

## Environment variables

See the example env file in this folder. Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (optional `CONTACT_FROM_EMAIL`) locally and in Vercel → Settings → Environment Variables. The contact form returns a 503 until they are set.

## Content updates

Videos and blog posts load automatically from the YouTube and Medium RSS feeds (hourly). Certifications live in `app/lib/certifications.ts`; images in `public/certs/`.

Update the page files under `app/`. Project links and profile links are currently maintained in the page source.
