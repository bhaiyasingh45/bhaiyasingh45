# Plan: The Next Shift plays like a video (2026-12-26)

## Goal
The voice continues from the introduction through every task, with music, a timeline, speed and a clear end. See ADR 0031.

## Steps
1. List the chapters of each workplace; one player keeps the position for voice, captions and scene.
2. Timeline, time, speed, music and sound in the control row; a finished message with the next workplace.
3. Write an original music loop as code; load it only when sound is allowed.
4. Remove the tour from the engine. Unit and browser tests; README, CHANGELOG, CLAUDE.md, AGENTS.md, ADR.

## Verification
- `npm test`, `npx tsc --noEmit`, `npx eslint .`, `npm run build`, `npm run test:next-shift`, `npm run test:navigation`.
- Screenshots at 1440, 900 and 390 px, light and dark; the owner listens to the music with the voice.
- Run `npm audit` on any package installed, added or upgraded; no known vulnerability may remain (a High/Critical finding
  blocks the change). No package is expected.
