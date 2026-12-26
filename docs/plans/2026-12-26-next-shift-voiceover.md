# Plan: a voiceover for The Next Shift (2026-12-26)

## Goal
Every workplace and task tells its own story aloud, so that visitors who do not read the text can still relate. See ADR 0029.

## Steps
1. Write 39 short scripts from the checked content: today, next, how real it is, what stays with people.
2. Record them locally in the owner's voice, copied from one sample with an openly licensed model; keep line timings and a hash of the words.
3. Add Listen, captions, divider movement, dimming, and tours that wait for the voice.
4. Unit and browser tests; README, CHANGELOG, CLAUDE.md, AGENTS.md, ADR.

## Verification
- Transcribe every recording and compare it with its script; a person listens before release.
- `npm test`, `npx eslint .`, `npm run build`, `npm run test:next-shift`, `npm run test:navigation`.
- Run `pip-audit` on the recording tools and `npm audit` on the site for any package installed, added or upgraded; no known
  vulnerability may remain (a High/Critical finding blocks the change).
