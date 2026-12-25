# Plan: publish "The Next Shift" (2026-12-25)

## Goal
Show visitors which repeated work people do by hand today and what could be automated, with a realistic, futuristic 3D
experience based on the supplied "Robots at work in the future" page. See ADR 0028 for the decisions and the review.

## Steps
1. Review the supplied page: run it, capture all nine scenes, read the code, check licences and every sourced claim.
2. Move the scenes into the site with a new renderer: divider, day and evening lighting, rooms, crash fix, pixel cap.
3. Typed content module, hub, nine industry pages, home section, navigation, command palette, sitemap, view counters.
4. Stills for first paint, phones, browsers without WebGL and link previews.
5. Unit and browser tests; README, CHANGELOG, CLAUDE.md, AGENTS.md, ADR.

## Verification
- `npm test`, `npm run lint`, `npm run build`, `npm run test:next-shift`, `npm run test:navigation`.
- Look at every workplace at 1440×900, and at 1280×720, 820 px and 390 px, in both themes.
- Run `npm audit` on any package installed, added or upgraded; no known vulnerability may remain (a High/Critical finding
  blocks the change).

## After release
- Open the live page on a real phone and a mid-range laptop; headless Chrome on an M4 Pro held about 60 fps.
- Share one link and check its preview image.
