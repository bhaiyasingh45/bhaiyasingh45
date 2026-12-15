# ADR 0019: Animated task windows with explicit illustration labels

Date: 2026-12-16
Status: Accepted; supersedes ADR 0017’s static-only presentation at the author’s explicit request.

## Context
The author wants readers to see computer tasks happening, using five containers with three or four rows each. Text lists alone did not communicate the experience of an operator selecting and editing software.

## Decision
Add one client island with five fictional app windows for email, spreadsheet, calendar, slides and a design canvas. A shared four-phase loop changes the workspace, highlights each task’s current step and moves an illustrative cursor. Provide pause/play and manual advance. Default to still examples for reduced motion, disable transitions under that preference, stop the timer offscreen and in background tabs, clean up listeners/timers, and preserve readable initial examples without JavaScript. Keep the illustration disclaimer visible and link the actual official demo separately.

## Alternatives
An external autoplay video depends on third-party availability and does not provide the requested five distinct containers. Presenting a fabricated UI as actual footage would mislead readers. Five independent timers would add unnecessary resource use and make pause behavior harder to reason about.

## Consequences
Motion is explicitly authorized for this component. No browser/device access, live agent, external embed, new package or real user data is involved. The email example stops at draft review; it does not imply an unattended send. Do not announce every animated update through an aria-live region. Preserve all five workflows on mobile and without motion.
