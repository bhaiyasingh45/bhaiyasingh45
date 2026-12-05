# Project instructions

Follow the user's global working preferences, including updating README files and CHANGELOG.md, saving plans in docs/plans, recording decisions in docs/adr, and never committing or pushing without an explicit instruction naming the branch. Never read credential files.

## Website content

- The Next.js website lives in `website/`; run its scripts from that directory.
- Native articles use App Router pages under `website/app/writing/`. Register their FeedItem metadata in `website/app/lib/articles.ts` so the home, blog and sitemap can include them. Medium RSS remains supported.
- Keep article prose and metadata server rendered. Use small client components for interactive explanations, accessible native controls, and CSS modules for article-specific styles.
- Both local and RSS article lists use `withLocalArticles`; native links stay in the same tab.
- Diagrams must remain understandable on mobile and without motion. Source protocol claims from official documentation; distinguish editorial recommendations and illustrative examples from measured results.
- Direct tools and MCP adapters should be described as alternative interfaces to reusable business capabilities. MCP does not replace existing enterprise APIs or provide workflow orchestration by itself.
- The MCP guide's `SystemVisuals.tsx` contains its opening comparison, selectable enterprise topology and provider portability diagram; `visuals.module.css` provides separate desktop/mobile map layouts. Keep host/client boundaries and text equivalents when changing diagrams.
- Distinguish model/provider API adapters from business functions. Direct tools can be provider-independent behind adapters; MCP standardizes client/server tool access and does not remove model capability differences.

- Home and Projects share six verified source-backed repositories. Remove README-only placeholders from the website without deleting repositories. See ADR 0009.

- Website messaging is deferred. Contact uses external profile links. POST /api/contact returns 410 before parsing submissions or calling a provider, even with old email settings. Form code is dormant. See ADR 0012.

- Shared atomic article reactions use Redis REST, expiring browser preferences and shared limits. Configure KV_REST_API_URL / KV_REST_API_TOKEN (or a complete explicit UPSTASH pair) and ENGAGEMENT_ADMIN_TOKEN, a random secret of at least 32 characters. Validate Origin against HTTP Host after a real test measured legitimate writes returning 403. No email settings are needed. See ADRs 0008, 0010 and 0011.

- Registered native articles expose Helpful / Needs clarification while prose stays server rendered. /engagement is a protected noindex owner summary. Forms and the launcher remain hidden. Reader preferences last up to 180 days; totals are lifetime reactions rather than verified unique people.
