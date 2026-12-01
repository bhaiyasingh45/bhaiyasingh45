# Make the MCP guide visually explain enterprise integration

## Request
The existing single-request diagram does not show multiple agents and systems clearly enough. Add prominent visual explanations of how agents, MCP clients, servers and existing enterprise APIs interact, and when each integration approach fits.

## Design and review
Keep DM Sans and Manrope, the existing blue `#245eea`, teal `#087f8c`, ink `#172033`, page `#f6f8fc`, white `#ffffff` and line `#dfe6f0`. Use labeled connections and actual invoice, CRM and ticketing capabilities. Put a side-by-side architecture comparison immediately after the introductory recommendation. Follow the terminology with a large enterprise system map; selecting a business task highlights its complete path and describes the return flow.

Layout: header → recommendation → visible comparison → contents → terminology → multi-agent system map → existing single-request walkthrough and article.

Desktop map: [three agents inside one host + MCP clients] → [three domain MCP servers] → [three enterprise systems]. A second host connects to the invoice server to demonstrate independent reuse. A narrow-screen diagram stacks these same columns vertically and keeps readable text sizes. Both diagrams have accessible descriptions and text equivalents; all visual state is driven by task buttons, without timed motion.

Review against the request: retain explicit host/client boundaries so the diagram does not imply that models call systems themselves. Show a small direct integration alongside shared MCP access; explain that direct tools can share services too. Do not imply that more agents automatically require MCP or that one server per enterprise system is mandatory.

## Work and validation
Implement SVG diagrams with scoped CSS and small React state, without new dependencies. Update the article navigation and related documentation, including an ADR for the rendering and responsive layout decisions. Run lint, build, generated-output checks and a local HTTP check. Try browser validation if a connected browser is available. Preserve unrelated existing work and do not commit, push or publish.

## 1 December continuation
Also address provider coupling: show provider-specific adapters converging on one reusable business function, with an optional MCP boundary. Explain that direct calling becomes tightly coupled when provider handling is mixed into business logic, while frameworks can normalize it. MCP does not make every model support every tool feature. Verify against the official OpenAI, Claude, Gemini and MCP documentation. Keep sample field names clearly labeled as illustrative fragments rather than runnable requests.

## Validation on 1 December
- `npm run lint`: passed.
- `npm run build`: passed with TypeScript and static generation of the updated article.
- Generated-page checks: all three new visuals and provider references present; navigation anchors, ARIA references and IDs valid; three task controls with one selected; article modification metadata updated.
- Refreshed local production preview on port 3012: HTTP 200, with all new visual sections confirmed in the served page.
- Reviewed the desktop and 375 px source SVG geometry using a fallback font. Fixed connections crossing the mobile section headings. These geometry previews do not verify the page CSS or browser behavior.
- Browser discovery again returned no connected browsers. Real clicks, keyboard behavior and full-page responsive layout remain manual checks.
- No dependencies added; no commits, push or production deployment. Existing unrelated configuration changes and credential files remain untouched.
