# ADR 0015: Existing profile photo as the site icon

## Context
The browser tab currently shows a generic globe. The user requested their photo as the icon when opening the site. The public profile photo already exists at /bhaiya.png as a square 460×460 PNG.

## Decision
Declare browser-icon and Apple-touch-icon metadata in the shared root layout, both referencing the existing public photo and PNG type. Pages inherit these head links. Reuse the asset unchanged; no image editing, generation, extra dependency or dynamic endpoint is needed.

## Alternatives and consequences
Duplicating the same portrait into an additional icon file would add another asset to maintain. Generating an icon at request time adds unnecessary code. Reusing the original keeps the photo consistent but downloads the existing full PNG (approximately 867 KB) for a cold icon request; a future measured optimization can add purpose-sized assets. Browsers manage favicon caching, so the new icon requires a deployment and may require reopening/refreshing an existing tab. This changes browser icons, not social-share images.
