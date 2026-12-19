# ADR 0020: "Neural interface" theme, dark by default, with a light toggle and a light reading surface

> **Superseded in part (2026-12-19):** the default theme is now light, at the owner's request; see ADR 0027. The dark theme remains available through the toggle, and everything else here still applies.

Date: 2026-12-19

## Context
The owner reviewed the live site and found it "too simple"; they asked for a futuristic, unique design with image cards and easy navigation. A dark theme was used once before and replaced on 2026-11-28 (commit 0327ac0, "Replace dark low-contrast theme with readable light design") because its text was hard to read. Any return to a dark design therefore has to prove its contrast rather than assume it.

The native articles (`/writing/*`) carry their own CSS modules with about 170 hard-coded colours and SVG diagrams drawn for light backgrounds.

## Decision
- Dark is the default theme. A header toggle (and the ⌘K palette / terminal `theme` command) switches to a light theme; the choice is stored in `localStorage` (`bs-theme`) and applied by an inline `<head>` script before first paint (`app/lib/theme-script.ts`), so there is no flash. `<html>` carries `suppressHydrationWarning` for that attribute only.
- Tokens live in `app/globals.css` under `:root, [data-theme="dark"]` and `[data-theme="light"]`. Signature elements: cyan/violet signal gradient, grid and glow background, monospace HUD labels, cards with a cursor-following spotlight (`Spotlight` in `Effects.tsx`), and a neural-network canvas in the home hero (`NeuralCanvas.tsx`).
- Articles keep their original light design on a "reading surface": `main:has(> article)` re-declares the previous light tokens exactly, so article diagrams and colours are unchanged in both themes.
- The sticky header stays opaque (`var(--surface)`, no backdrop filter, ADR 0013); reveal behaviour is unchanged (ADR 0014).
- Unused `--subtle` was removed from both theme token sets because it measured below AA for text (4.14:1 dark, 2.78:1 light); the reading surface keeps its original copy.

### Measured contrast (WCAG 2.x relative luminance, 2026-12-19)
| Pair | Dark | Light |
| --- | ---: | ---: |
| Body text on page | 10.7:1 (`#bcc7dc` / `#070b14`) | ≥ 8.3:1 (`#3b4760`) |
| Body text on cards | 9.86:1 | ≥ 8.3:1 |
| Secondary text on cards / page | 6.63–7.19:1 (`#97a3bd`) | 5.51–5.83:1 (`#566279`) |
| Accent text | 11.37–13.34:1 (`#7ee3f8`) | 6.26–6.54:1 (`#0b6177`) |
| Primary button label | 8.85–11.02:1 (`#06101f` on the cyan→violet gradient) | 5.36–7.10:1 (white on `#0e7490`→`#6d28d9`) |
| Terminal (always dark) | 7.13:1 dim text, 10.5:1+ links and errors | same |

Every text pair meets AA (4.5:1); body text meets AAA (7:1) in both themes.

## Alternatives
- **Light only, more ornament**: safest for readability but does not meet the "futuristic" request.
- **Follow `prefers-color-scheme`**: most visitors on light OS settings would never see the designed look; the explicit toggle keeps both available.
- **Dark articles**: would require re-colouring every article module and diagram and risks repeating the 0327ac0 readability failure.

## Consequences
- This partly reverses the 2026-11-28 light-only decision; the reversal is justified by the measurements above and the toggle. If the owner prefers light by default, change `data-theme="dark"` in `app/layout.tsx` and the script's fallback; no other code depends on the default.
- New colours must be measured before use; record failures here.
- The neural canvas pauses offscreen and in background tabs and draws a single still frame for reduced motion.
