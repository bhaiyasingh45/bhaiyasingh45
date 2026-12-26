# ADR 0028: The Next Shift, a 3D before-and-after of repeated work

Date: 2026-12-25

## Context
The owner supplied a standalone three.js page, "Robots at work in the future": nine workplaces, 29 tasks, each scene built
twice (people, then robots). It was to be published on the site with a cleaner, more realistic and more futuristic design.

Review of the supplied page, measured in headless Chrome at 1440×900:
- Its render loop threw `Cannot read properties of undefined (reading '3')` while switching industry, because the labels
  were rebuilt for the new industry before its scene existed.
- Each scene got half the width, in front of a flat pastel colour, with duplicated labels covering the action.
- The wheel zoomed instead of scrolling, and arrow and number keys were captured globally.
- three.js and fonts came from third-party CDNs. All content needed JavaScript and WebGL.
- A check of its 34 sourced claims found none invented, but about a dozen overstated, out of date or weakly sourced.

## Decision
- **Name and idea**: "The Next Shift". The present is the day shift, done by people. The future is the next shift: the same
  place, lit for evening, worked by robots. The lighting difference makes the two halves readable at a glance.
- **Divider**: one full-width scene, one camera, and a draggable divider that wipes between the shifts. Each side shades only
  its own part of the frame (scissored passes), so the wipe costs about one full frame. Opening one task switches to side by
  side, because the divider can cut a worker out of view; the visitor's own choice of mode wins.
- **Controls**: one 44 px row over the scene: previous/next and a workplace list, a task list, and Details, tour and pause.
  The day/next text is closed until asked for. The first version kept nine tabs, task buttons and this text in a fixed panel;
  at 1472×819 it took about 230 px of a 750 px stage, and the owner rejected it for hiding the scene (2026-12-25). Do not
  bring a permanent panel back. A full-screen button shows the stage alone. Below 900 px nothing covers the scene, so the
  controls and the text follow it.
- **Pages**: `/next-shift` (hub and index of all tasks) and nine static pages `/next-shift/<industry>`. The stage lives in the
  route layout, so moving between them keeps the loaded models. `#task` in the URL opens that task.
- **Content first**: every task is server rendered. Two stills per workplace drive the same divider before the 3D loads,
  without WebGL and on phones.
- **Loading**: about 6 MB for the first scene (compressed). It starts by itself from 900 px wide; phones and data-saver visitors tap to
  start it.
- **Engine**: `app/next-shift/engine/`. The supplied scene modules stay close to their original form; `index.js` (renderer) and
  `lighting.js` (day and evening rigs, rooms, skies, lamps) are new. `three` is pinned to 0.170.0, the version the scenes were
  written for, and self-hosted through the bundle.
- **Honest labels**: every task is "In daily use", "Early sites" or "Our projection", with sources for the first two.

## Alternatives
- **Embed the supplied page in an iframe or as static files**: quickest, but keeps the CDN requests, the crash, the separate
  look and no indexable content.
- **Rewrite with react-three-fiber**: adds packages and a rewrite of about 200 KB of working scenes for no visible gain.
- **Upgrade to three 0.188.0**: 18 releases of renderer changes would have to be re-checked in 18 scenes.
- **Path-traced or video scenes**: more photographic, but no free camera, no divider and a far larger download.

## Consequences
- New dependency `three@0.170.0`; `npm audit` reports nothing for it.
- Next.js scrolls to a new page's own content after a link, which is below the layout's stage: visitors landed 762 px down, on
  the table (fixed 2026-12-26). Every page in this route therefore starts with `PageTop`. Keep it when adding a page.
- About 15 MB of models and 4.6 MB of stills in `public/next-shift/`, cached for a week. Rename a model file if its content changes.
- Licence texts ship at `/next-shift/licenses.txt` and must stay with the models. No maker endorses the page.
- Quality steps down on slow devices (ambient occlusion first, then glow and resolution) and tries once to recover when frames
  are fast again. Edges are smoothed at every level: the owner's first screenshot was jagged because one busy moment had
  dropped the scene to an unsmoothed level for good. Shading is capped at 3.2 million pixels.
- After changing a camera, light or scene, render the stills again.
- Supersedes nothing; the site's theme, header and article rules still apply.
