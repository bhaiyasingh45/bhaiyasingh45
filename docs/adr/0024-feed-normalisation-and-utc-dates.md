# ADR 0024: Feed normalisation, curated topics and UTC dates

Date: 2026-12-19

## Context
A headless-Chrome review of the live site (1440×900 and 390×844) and of the raw feeds measured:
- `/youtube` threw React hydration error #418 on every load. `formatDate()` called `toLocaleDateString()` without a time zone inside a client component, so the server (UTC) and a Dubai browser rendered different days for late-evening uploads (e.g. "10 Dec" against "11 Dec").
- A blog card was titled "✨ ’…": the Medium title is written in Unicode "mathematical bold" letters, which the RSS title drops.
- Blog filter chips were raw Medium tags with case duplicates ("Agentic AI" and "Agentic Ai", plus "Ai", "Aco", "Gpt 4o").
- Video topics were weak: the IRCTC voice demo was filed under "Cloud & Data" and five GITEX videos under "Other".
- Medium `pubDate` values are RFC 2822 strings, which are invalid in `<time dateTime>`.
- YouTube titles end in hashtags ("… From Scratch #claude").
- While writing tests, a video without `media:statistics` parsed as 0 views (`Number("")` is 0), which would have shown "0 views" for an unknown count.
- The three newest long videos were same-day GITEX streams with near-identical thumbnails, so the home strip showed three look-alike cards.

## Decision
In `app/lib/feed.ts`:
- NFKC-normalise titles and summaries (`cleanText`). When a title has fewer than four letters, use the post's first sentence (`readableTitle`).
- Ordered, curated topic rules for videos and posts, tested against the title first and then the description or tags, with "Other" last. Topic detection uses the full title, hashtags included; cards show the title without trailing hashtags (`stripHashtags`, which never empties a title).
- Stable ids (`yt:<id>`, `medium:<post id>`, `local:<slug>`), Shorts detection from `/shorts/` links, and YouTube view/like counts only when present (`count()`).
- `isoDate()` stores ISO dates for both feeds. `lib/format.ts` formats dates with a fixed `timeZone: "UTC"` `Intl.DateTimeFormat`, so server and browser output match.

In `app/page.tsx`, the home video strip picks newest first but one per topic before any topic repeats (`pickAcrossTopics`).

## Alternatives
- **Render dates only on the client**: avoids the mismatch but leaves an empty date until hydration and none without JavaScript.
- **Show raw Medium tags**: inconsistent casing and author-specific tags make poor filters.
- **Edit titles at the source**: not possible for RSS consumers; display-only normalisation leaves the source untouched. Author typos (the Medium title "GPT-40 Mini") are not changed.

## Consequences
- New videos and posts are categorised automatically. Unmatched items fall into "Other"; adjust the rules when a new theme appears.
- Covered by `tests/feed.test.mjs` with fixtures that mirror the measured entries.
