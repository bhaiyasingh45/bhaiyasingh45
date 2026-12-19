# ADR 0026: Compact mobile navigation menu

Date: 2026-12-19

## Context
The live header shows every navigation link in one row and lets the row wrap. A measurement of the live site in headless
Chrome at 390×844 found the sticky header was **181 CSS px tall**: the links wrapped onto two rows. It covered about
21% of the viewport on every page, including while reading articles. ADR 0013 requires the header to stay sticky and
opaque, so the fix had to make it shorter rather than see-through.

## Decision
- **Below 1080 px** the links collapse behind a menu button (`SiteHeader.tsx`, `.menu-toggle`). Wider screens keep
  the single row of links.
- The button carries `aria-expanded`, `aria-controls="site-nav"` and an "Open menu"/"Close menu" label. The open menu
  drops below the header as a two-column grid of large tap targets, on the same opaque `var(--surface)` background.
- **The menu closes** when a link is chosen, when Escape is pressed and when the route changes (Back included). It
  remembers the pathname it was opened on, so a menu left open on one page never carries over to the next page.
- At 1220 px and below, the search button and the YouTube link shrink to 38 px icons. On phones (≤640 px) the
  wordmark subtitle, the YouTube link and the search shortcut hint are hidden.
- The browser regression (`npm run test:navigation`) opens and closes the menu through the toggle whenever it is
  visible. It asserts `aria-expanded`, an opaque `rgb()` background, no backdrop blur, a top offset of 0 and, at
  widths up to 640 px, a header no taller than 80 px.

## Measured result
| Width | Live header | New header |
| --- | --- | --- |
| 390 px (mobile) | 181 px | 63 px |
| 1365 px (desktop) | — | 69 px |

## Alternatives
- **Horizontally scrolling link row**: keeps every link one tap away, but hides some links off-screen with no
  visible cue on touch devices.
- **Bottom tab bar**: needs more than eight tabs or a "more" overflow, and takes space from article reading.
- **Hiding the header on scroll**: conflicts with the sticky-header decision in ADR 0013 and causes layout jumps.

## Consequences
- Without JavaScript on a narrow screen the toggle does nothing. Every page link is still reachable in the footer's
  Explore and Content columns, and the home sections stay visible (ADR 0014).
- A new navigation entry appears in the menu grid automatically, because both layouts render `navigation` from
  `app/lib/site.ts`. Check the 1080–1220 px range when adding one, since the desktop row is tightest there.
