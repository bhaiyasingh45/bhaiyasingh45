# ADR 0031: The Next Shift plays like a video

Date: 2026-12-26

## Context
The owner reported that the voice stopped after "Here are three jobs to compare" and nothing followed. Every recording ended by
itself; only a separate "Play tour" button went on to the next task, and few visitors would press it. The owner also asked for
background music, a timeline to move along, a speed setting, and a sign that the story is complete. This extends ADR 0029.

## Decision
- **One story per workplace**: the introduction, then every task, without a click. The main page welcomes, then plays
  Manufacturing. The tour in the 3D engine and its button are removed.
- **One position drives everything** (`player.ts`): voice, captions, timeline, task list and scene. Choosing a task and moving on the
  timeline are the same action.
- **A clear end**: "Warehouse: finished", with Watch again and Next. It does not open the next workplace by itself, so visitors
  can tell that it is complete.
- **A thin timeline above the slim row.** The controls take 76 px instead of 44 px on wide screens. The owner rejected a panel over the
  scene (ADR 0028), so nothing larger is added. The timeline is a native range input, for touch, keyboard and screen readers.
- **Speed** changes the voice (its pitch stays) and the movement of the scene, not the music.
- **Original music**, written as code from sine waves: a quiet 53-second loop, about 17 dB below the voice, with less energy where speech is.
  It has its own switch and starts with the first sound that the browser allows.
- **Silence never stops the story**: while the browser holds the sound back, or when a recording does not load, a timer carries on.

## Alternatives
- **One long recording per workplace**: simple to seek, but a changed word means a new file for the whole workplace, and links to one task need offsets.
- **A library track or generated music from a model**: needs a licence or credit; open music models often forbid commercial use.
- **Real video files**: free seeking inside a scene, but large, and they lose the divider, the camera and the sharp picture.

## Consequences
- The scene is live and its work repeats, so the timeline chooses the task and the words, not an exact frame of the movement.
- 421 KB of music, loaded once after the first action. A whole workplace loads 400 to 650 KB of voice, one task at a time.
- On phones the voice describes each task over the still picture until the visitor starts the 3D scene.
