# ADR 0029: A recorded voiceover for The Next Shift

Date: 2026-12-26

## Context
The owner asked for a voiceover on every scene, so that anyone can relate to what is shown. The scenes are live 3D, not
video files, so the voice has to follow what the visitor opens. Browsers block sound until a visitor acts on the page.

## Decision
- **One clip per view**: the hub, nine introductions and 29 tasks. Each clip has the same order: what a person does today,
  what the robot does, how real it is, and what stays with people. The words are written for the ear, in plain English, and
  claim nothing beyond `lib/next-shift.ts`; projections are called our own picture of the future.
- **The owner's voice, recorded in advance.** The first set used a stock female voice (Kokoro-82M). The owner asked for their own
  voice without reading every line, supplied a recording for that purpose and approved copying it (2026-12-26). Qwen3-TTS 1.7B
  (Apache 2.0) reads the lines in that voice on the owner's machine. The site only serves MP3 files, and the hub page says that
  the voice is a computer-made copy.
- **The sample stays private**: it is never committed or uploaded. Never copy anyone else's voice without their agreement.
- **Starts by itself** (owner's decision, 2026-12-26, replacing a "Listen" button that visitors might not press). Browsers refuse
  sound until a click, tap or key press on the site, and no page can change that. Chrome refuses even a muted start, so until then a
  timer moves the captions and divider, a line invites the visitor to click anywhere, and that first action starts the clip again aloud.
- **Always easy to stop**: a speaker button turns it off for the visit, and Pause stops it with the scene (WCAG 1.4.2).
- **Tied to the picture**: line timings drive captions and the divider. If the visitor drags the divider, the voice leaves it
  alone for that clip. A tour waits for the end of each clip.
- **Always captioned**, so it works without sound. Full text for every task is already on the pages.

## Alternatives
- **The browser's own speech synthesis**: no files, but the voice differs on every device and is often poor, and line timing is unreliable.
- **A paid voice service**: good voices, but adds an account, a key and cost, and sends the text to another company.
- **macOS system voices**: their licence does not clearly allow publishing.
- **The owner reading all 39 clips**: the most natural result, but declined as too much work.
- **F5-TTS and XTTS-v2** for copying the voice: their model licences are non-commercial or restricted.

## Consequences
- 3.8 MB of recordings in `public/next-shift/voice/`; about 100 KB is loaded per clip. No package is added to the site.
- Changing a word means recording that clip again. A unit test compares a hash of the words with the recording.
- The recordings were checked by speech-to-text (`verify.py`), which finds wrong words but does not judge tone. By the model's own speaker
  comparison, trial clips scored 0.98 to 0.99 against the owner's voice; other voices scored about 0.93.
- English only.
