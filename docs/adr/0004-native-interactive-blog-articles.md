# ADR 0004: Native interactive blog articles alongside Medium RSS

## Context
The blog previously displayed only Medium RSS entries. The MCP versus direct tool-calling guide needs interactive architecture and decision explanations that run on the personal website.

## Decision
Implement the article as a Next.js App Router page with static server-rendered prose and small client components for interaction. Keep styles in a CSS module and diagrams in semantic HTML/CSS. Register article metadata in `app/lib/articles.ts` and merge the local entries with the existing RSS posts for the homepage and blog, newest first. Local links open in the same tab; external media keep their existing behavior. Include local article routes in the sitemap.

Use explicit conditional recommendations rather than a numerical score: missing usable integration takes priority, an existing suitable MCP server or independently maintained consumers makes evaluating MCP appropriate, and one owned runtime starts with direct tools. Keep that decision in a pure, typed function in `decision.ts` so the eight input combinations can be checked independently of the UI. The result is editorial guidance, not a benchmark or automatic architecture decision. Reuse a business service behind either adapter.

## Alternatives
Medium-only publishing cannot host the intended interaction. A CMS, MDX pipeline or diagram package adds dependencies and maintenance for one article. Separate copies of business logic behind each adapter would drift. A weighted quiz would imply unsupported precision.

## Consequences
Native articles remain available when RSS is unavailable. Adding an article requires a page, registry entry and content review; its sitemap entry follows the registry. Interactive controls progressively enhance prose and diagrams. No package installation or audit is required. This extends ADR 0002: RSS remains the source for external posts, while authored local articles are maintained in the repository.
