# ADR 0027: Light theme by default

Date: 2026-12-19

## Context
ADR 0020 shipped the "neural interface" redesign with the dark theme as the default and a toggle for light. After
reviewing the deployed site, the owner asked for the white (light) theme to be the default instead. This matches the
2026-11-28 decision (commit 0327ac0) that moved the site to a light design for readability. Both themes already meet
the measured contrast targets from ADR 0020 (body text at least 7:1, other text at least 4.5:1).

## Decision
- `<html>` is server-rendered with `data-theme="light"` (`app/layout.tsx`), and the browser `theme-color` is `#ffffff`.
- `currentTheme()` (`components/theme.ts`) treats any value other than `dark` as light, so the toggle switches to
  dark first.
- The inline head script (`lib/theme-script.ts`) is unchanged in behaviour: it applies a saved `bs-theme` choice before
  first paint. Visitors who choose dark keep it across visits; everyone else sees light.
- The dark theme, the toggle, the always-dark home terminal and the light article reading surface are unchanged.

## Verification
In a fresh headless Chrome profile (no saved choice), at 1440 px and 390 px: `data-theme` is `light`, the page background
is `rgb(244, 247, 252)`, the opaque header is `rgb(255, 255, 255)` and `theme-color` is `#ffffff`. Toggling switches to
dark (`rgb(7, 11, 20)`), stores `bs-theme=dark`, survives a reload and toggles back to light. No page errors.

## Alternatives
- **Follow the operating system (`prefers-color-scheme`)**: visitors would get dark or light depending on their device,
  not the white default the owner asked for.
- **Remove the dark theme**: loses a working option for visitors who prefer it, with no benefit.

## Consequences
- Supersedes the default-theme part of ADR 0020; the rest of ADR 0020 stands.
- Visitors who chose dark on the earlier release keep dark (their choice is stored). Visitors who never toggled
  now see light.
- The `:root` token fallback in `app/globals.css` still holds the dark tokens. It is not used, because `<html>`
  always carries `data-theme`.
- The browser `theme-color` stays `#ffffff` when a visitor switches to dark, because it comes from the static
  `viewport` export.
