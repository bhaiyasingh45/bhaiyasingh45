# Changelog

## Add article reactions and owner feedback interface
- Registered native articles expose Helpful / Needs clarification while prose stays server rendered. /engagement is a protected noindex owner summary. Forms and the launcher remain hidden. Reader preferences last up to 180 days; totals are lifetime reactions rather than verified unique people.

## Add persistent reactions and protected feedback API
- Shared atomic article reactions use Redis REST, expiring browser preferences and shared limits. Configure KV_REST_API_URL / KV_REST_API_TOKEN (or a complete explicit UPSTASH pair) and ENGAGEMENT_ADMIN_TOKEN, a random secret of at least 32 characters. Validate Origin against HTTP Host after a real test measured legitimate writes returning 403. No email settings are needed. See ADRs 0008, 0010 and 0011.

## Disable website messaging and email delivery
- Website messaging is deferred. Contact uses external profile links. POST /api/contact returns 410 before parsing submissions or calling a provider, even with old email settings. Form code is dormant. See ADR 0012.

## Curate verified projects across portfolio pages
- Home and Projects share six verified source-backed repositories. Remove README-only placeholders from the website without deleting repositories. See ADR 0009.

## 2026-12-05 (six pillars article)
### Added
- Native `/writing/six-pillars-of-ai-engineering` article with ten accessible SVG diagrams, the illustrative TripMate example, tables, glossary, reading roadmap and checked references.
- Author, canonical, social and BlogPosting metadata; local thumbnail and registry entry for the home, blog and sitemap.
- Article-scoped styles with keyboard-accessible scrolling diagrams and tables, both README updates, implementation plan and ADR 0007.
### Changed
- Widened the Six Pillars article from 820px to the site’s 1160px desktop container to reduce empty side margins, retaining compact mobile gutters.
- Adapted the supplied draft’s model-dependent prompting advice, qualified memory and performance claims, and removed one unverifiable reference.


## 2026-12-01 (enterprise MCP visuals)
### Added
- Prominent direct-tools/MCP comparison and a selectable system map connecting three agents, host-side MCP clients, domain MCP servers and ERP/CRM/ticketing APIs, including reuse by an independent application.
- Separate desktop/mobile map layouts, SVG accessibility descriptions, selected-route explanations and a provider portability diagram.
- Model-switching discussion with official OpenAI, Claude and Gemini references: provider adapters can vary while the business function stays shared; MCP does not erase model-specific requirements.
- Updated article navigation, modification metadata, authoring guidance, implementation plan and ADR 0005.

## 2026-11-29 (native MCP guide)
### Added
- Native article at `/writing/mcp-vs-tool-calling`: direct tools versus MCP for enterprise agent applications, with a route explorer, request trace, invoice workflow, comparison table, decision helper and official references.
- Local article registry, vector thumbnail, canonical and social metadata, and automatic article inclusion in the sitemap.
- Authoring guidance in the READMEs and AGENTS.md, implementation plan and ADR 0004.
### Changed
- Home and blog listings combine native articles with Medium RSS posts, newest first; native articles stay listed if the feed is unavailable.
- Local media cards open in the current tab; external media retain their existing new-tab behavior.

## 2026-11-29 (header and icons)
### Changed
- Header is now a full-width, sticky, frosted-glass bar; the "BS" badge is replaced by a small round profile photo; nav links get a hover underline.
### Added
- Inline SVG icons for GitHub, LinkedIn, Hugging Face and YouTube in the home social row, footer, header button, YouTube page and contact page; a YouTube link added to the home social row.

## 2026-11-29 (update)
### Changed
- Email address removed from the site (footer, home, contact page, site links); visitors reach the owner via the contact form or LinkedIn. The footer links to /contact instead.
### Added
- Animated background (drifting gradient orbs and moving grid), fade-up page entrances, scroll-reveal sections, floating hero profile, shimmering name, hover zoom on card images. All animation is disabled under `prefers-reduced-motion`.

## 2026-11-29
### Added
- Image-rich card redesign: certification cards with badge images, YouTube video cards with thumbnails and category filter (`/youtube`), blog cards linking to posts (`/writing`).
- Contact page (`/contact`) with a form that emails the owner via Resend, plus direct email and LinkedIn links.
- YouTube and Medium RSS feeds read server-side (revalidated hourly); videos and posts are auto-categorised.
- Local profile photo and certification images under `website/public/`.
### Changed
- Canonical site URL is now `https://www.bhaiyasingh.com`.
- Navigation adds YouTube and Contact; Writing renamed Blog.
- Home page shows latest videos and posts and a contact call to action.
- Role shown as Lead AI Engineer @ Nagarro, Dubai.
### Fixed
- Undefined `gradient-text` class on projects and lab pages.
