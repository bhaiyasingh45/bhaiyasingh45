# ADR 0005: Explicit enterprise architecture visuals in the MCP guide

## Context
The author reviewed the guide and reported that the visuals did not communicate how multiple agents, MCP and multiple enterprise systems interact. The existing diagram follows one invoice request and requires a route selection; it does not present the organization-wide topology at a glance.

## Decision
Add an always-visible comparison near the article opening and an interactive enterprise map after the terminology. Use semantic HTML/CSS for the overview and portability diagrams so their text wraps without scaling. Draw the topology with inline SVG and scoped CSS, with readable labels, directional paths, grouped host/client boundaries and an additional independent host reusing the invoice server. Task buttons select a business capability, highlight its complete route, and update a textual explanation of the request and return. Provide SVG titles/descriptions and text equivalents. Desktop and mobile layouts use separate SVG geometries with the same domain data, switching via CSS; mobile follows the same path from top to bottom. Narrow screens enlarge the main labels and hide secondary SVG text, which remains available in the accompanying explanation.

The depicted server-per-domain arrangement is illustrative. It is not a recommendation that every agent or backend needs a separate server. Preserve the distinction between application orchestration, protocol access and business APIs. Direct tools can also reuse a shared service.

The 1 December continuation adds a provider portability visual: OpenAI, Claude and Gemini feed a provider-adapter layer, then either a direct handler or an MCP route, both backed by the same business function. This distinguishes provider-specific request/result formats from reusable implementation. It avoids claiming that MCP eliminates all model-specific handling or that direct calling always requires a new business function per model. The overview and portability graphic share the client module for their diagram primitives and are pre-rendered with the article; only the enterprise map has interactive state.

## Alternatives
More prose or another sequence of generic cards would not address the user's request to see the topology. Raster images would be harder to update, highlight and describe accessibly. A diagram library or canvas adds dependencies or makes text accessibility harder. Scaling one wide SVG onto a phone makes labels too small; horizontal scrolling hides the complete path.

## Consequences
The architecture is visible without interacting. The same selected capability is readable as a diagram and as text. Inline vector paths require deliberate coordinates, so both responsive variants need review when nodes change. There are no new dependencies, network calls or autonomous animations.

A source-geometry review at 375 px found that vertical mobile routes crossed the two layer headings (baselines at SVG y=304 and y=485). White heading bands now separate those labels from the underlying paths. Preserve those bands if coordinates change. This was a local rendering with a fallback font, not a browser screenshot or verification of the complete page.
