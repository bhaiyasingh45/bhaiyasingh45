# Plan: likes and views on every page (2026-12-26)

## Goal
Every page, article and Next Shift scene shows its own views and can be liked. The owner sees both per page. See ADR 0030.

## Steps
1. Reactions by page path, with earlier "Helpful" votes kept as likes; the cookie is set only by a click.
2. One Like button and one shared store; a bar on every page; views and Like in the Next Shift control row.
3. One table of views and likes in the owner dashboard.
4. Unit, real-Redis and browser tests; README, CHANGELOG, CLAUDE.md, AGENTS.md, setup guide, ADR.

## Verification
- `npm test`, `npx eslint .`, `npx tsc --noEmit`, `npm run build`.
- `npm run test:integration` against a disposable Redis, including a vote saved under the earlier name.
- `npm run test:next-shift`, `npm run test:navigation`; screenshots at 1440, 1000, 900 and 390 px, light and dark.
- Run `npm audit` on any package installed, added or upgraded; no known vulnerability may remain (a High/Critical finding
  blocks the change). No package is expected.
