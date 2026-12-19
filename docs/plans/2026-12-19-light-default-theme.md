# Plan: Light theme by default (2026-12-19)

## Context
After the redesign went live with the dark theme as default (ADR 0020), the owner asked for the white theme to be the
default instead. Both themes already pass the measured contrast targets.

## Changes
1. `website/app/layout.tsx`: render `data-theme="light"` and set `themeColor` to `#ffffff`.
2. `website/app/components/theme.ts`: treat anything other than `dark` as light, so the toggle goes to dark first.
3. `website/app/lib/theme-script.ts`: comment only; saved choices are still applied before first paint.
4. Docs: ADR 0027 (and a superseded note on ADR 0020), `AGENTS.md`, `CLAUDE.md`, both READMEs, `CHANGELOG.md`.

## Verification
- `npm test`, lint, `npx tsc --noEmit` and `npm run build` from `website/`; `npm run test:navigation` (opaque header in
  the light theme, mobile menu).
- Fresh browser profile at 1440 px and 390 px: light theme, white header, `theme-color` `#ffffff`; toggle to dark
  persists after reload and toggles back.
- Check the live site after deployment.
- Dependency audit: run `pip-audit` (Python) / `npm audit` (npm) on any package installed, added or upgraded; no known
  vulnerability may remain (a High/Critical finding blocks the change).

## Outcome
Fresh-profile check passed at both widths, with no page errors. No packages were added.
