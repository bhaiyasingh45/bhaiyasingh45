# bhaiyasingh.com

Personal portfolio and publishing hub for Bhaiya Singh.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Plain CSS
- Vercel deployment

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
5. Add `bhaiyasingh.com` and `www.bhaiyasingh.com` under Project → Settings → Domains.
6. Copy the exact DNS records Vercel displays into Hostinger's DNS editor.

Do not replace existing DNS records until Vercel tells you which records to add or change.

## Content updates

Update the page files under `app/`. Project links and profile links are currently maintained in the page source.
