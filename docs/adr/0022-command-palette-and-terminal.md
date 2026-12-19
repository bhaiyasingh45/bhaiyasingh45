# ADR 0022: Command palette and interactive terminal as signature features

Date: 2026-12-19

## Context
The owner asked for unique features that make a visitor "feel" the site is different, plus easy navigation across many cards (pages, projects, credentials, 15 recent videos, Medium and native posts, lab experiments).

## Decision
- **⌘K / Ctrl K command palette** (`CommandPalette.tsx`, mounted once in the root layout): a native `<dialog>` with an ARIA combobox and listbox (`aria-activedescendant`), arrow keys, Enter and Escape. It also opens with `/` and from the header search button. Static entries (pages, native articles, projects, lab, credentials, actions, socials) ship with the component. Videos and Medium posts load once, on first open, from `GET /api/search` (CDN cache `s-maxage=3600`). Opening a Medium post through the palette records an "open" (ADR 0021).
- **Interactive terminal** on Home (`Terminal.tsx`): commands such as `help`, `whoami`, `stack`, `projects`, `lab`, `videos`, `posts`, `certs`, `cd <page>`, `open <site>`, `theme`, `views` and `sudo hire-me`. It has Tab completion, history, Ctrl+L, and tappable command chips for touch screens, and renders output in a `role="log"` region. It stays dark in both themes, like a real terminal. Its data comes from the same modules as the pages (`lib/site.ts` `toolbox`, `projects.ts`, `lab.ts`, `certifications.ts`), so it cannot drift from them.
- Supporting touches: a reading-progress bar on native articles, a typed focus line in the hero (runs once, static for reduced motion), and generated cover art for project cards instead of placeholder images.

## Alternatives
- **AI chat assistant about the owner**: needs a model API key, cost controls and guardrails against invented claims about a real person; out of scope for this change.
- **WebGL/3D hero**: heavier bundle and GPU cost for a decorative effect; the 2D canvas gives the same feel and pauses when not visible.

## Consequences
- The palette is a client component on every page. Its static lists are small, and feed data is fetched lazily.
- Commands and palette entries must be updated when content modules change. Both read the shared modules, so adding a project or experiment updates them automatically.
- Keyboard shortcuts are ignored while typing in inputs, except Escape.
