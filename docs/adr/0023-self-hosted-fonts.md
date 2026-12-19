# ADR 0023: Self-hosted fonts through next/font

Date: 2026-12-19

## Context
`globals.css` loaded DM Sans and Manrope with a render-blocking `@import` from Google Fonts, so every visitor's browser contacted Google before text could render. The article CSS modules referred to the fonts by literal family names (`'Manrope'`, `'DM Sans'`).

## Decision
Use `next/font/google` in `app/layout.tsx`, which downloads the fonts at build time and serves them from the site:
- Space Grotesk (`--font-display`) for headings, DM Sans (`--font-dm-sans`) for body text, JetBrains Mono (`--font-mono`, not preloaded) for HUD labels and the terminal, and Manrope (`--font-manrope`, not preloaded) for the native articles' headings.
- The 12 literal `'Manrope'` / `'DM Sans'` references in `engagement.module.css` and the article modules now use `var(--font-manrope)` / `var(--font-dm-sans)`. They are the same fonts, but `next/font` gives them hashed family names, so the literal names would no longer match.

## Alternatives
- **Keep the `@import`**: render-blocking and a third-party request per visitor.
- **Commit font files and use `next/font/local`**: same result with more files to maintain.

## Consequences
- No font request leaves the site at runtime; builds need network access to fetch the fonts (true on Vercel).
- `display: swap` avoids invisible text; only the display and body fonts are preloaded.
- New CSS must use the font variables, never literal family names.
