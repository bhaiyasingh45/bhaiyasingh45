# ADR 0016: Source-backed Skydive article and exposure explorer

Date: 2026-12-15
Status: Accepted

## Context
The author requested publication of launch coverage with official imagery, features, limitations and startup/industry analysis. The website already supports server-rendered native articles and small client islands.

## Decision
Add `/writing/openai-skydive` and register it in the shared article feed. Preserve official launch artwork and the official Dock icon screenshot locally with provenance and attribution. Use one small client component to select startup exposure categories; include the complete analysis in native details elements so readers without JavaScript can access every category. Keep facts linked to primary sources and editorial assessments explicitly labelled. Reuse the site's typography and surfaces with scoped responsive styles, native buttons, visible focus and no automatic animation.

## Alternatives
A Medium-only post would miss native discovery and interaction. A full client-rendered article would add unnecessary JavaScript and weaken progressive enhancement. Fabricated product imagery could misrepresent the launch. Quantitative risk scores would imply unsupported measurement.

## Consequences
The route participates in home, writing, sitemap and native reactions automatically. Launch eligibility and limits are dated and must be rechecked before future edits. Vendor benchmark claims remain attributed; the inconsistent human-time comparison in the launch post is omitted. No dependencies or external interactive embeds are introduced. Official assets remain OpenAI's property and are used as attributed editorial illustrations.
