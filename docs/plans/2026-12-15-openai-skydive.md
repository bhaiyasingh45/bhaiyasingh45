# Skydive launch article

## Scope
Publish a sourced native article covering the 14 December 2026 launch, features, access, limitations, startup exposure and industry response. User explicitly requested publication and merge to main. Preserve unrelated changes in the original checkout through an isolated worktree.

## Design
Reuse site fonts and white surface (#ffffff), ink (#152238), muted slate (#526176), blue (#2459a9), pale blue (#edf4fc), and border (#d6e0ec). Left-aligned readable prose, official launch artwork, a compact official Dock screenshot, and one interactive exposure explorer. Layout: title / official image / introduction / contents / features / constraints / exposure explorer / industry response / sources. No autonomous animation. The distinctive element is the exposure map: selecting a business category explains substitution pressure and defensibility, without fabricated numerical risk scores. This fits the subject better than a generic dashboard or animated product imitation.

## Implementation
1. Retrieve official image assets and document provenance.
2. Server-render article and source citations; isolate category selection in one client component, with all analyses present in server-rendered native disclosures.
3. Register feed metadata and social image; update root/website README, changelog and ADR.
4. Run lint, production build and relevant browser checks at desktop/mobile, keyboard, reduced motion and without JavaScript.
5. Commit small logical concerns, merge to main, push for configured Vercel deployment and verify public route where possible.

## Evidence and caveats
Sources checked 15 December 2026: official launch, Help Center, Skydive system-card appendix and official launch video. OpenAI's launch text reports an inconsistent human benchmark time; omit the human comparison entirely. Report only vendor-attributed action response and task timings, never general productivity guarantees. Startup analysis is editorial and category-based. No hands-on use is claimed.

## Validation
- `npm run lint`: passed.
- `npm run build`: passed; native article prerendered and registered. An initial build with dependencies symlinked outside the worktree failed Turbopack root resolution; copying the existing dependencies locally resolved it without changing project configuration or packages.
- `npm test`: all 13 existing tests passed in the isolated checkout.
- Temporary Playwright Core installed outside the repository: npm audit found zero vulnerabilities; no project dependencies added.
- Isolated headless Chrome at 1440px and 375px: all five category selections, pressed states, keyboard activation, native disclosures, both images, no document overflow and no runtime errors passed with reduced motion enabled.
- JavaScript disabled at 375px: prose and all five native category disclosures readable.
- Home, writing and sitemap include the new route.
- Official launch artwork visually inspected. Browser screenshots saved outside the repository at `/tmp/skydive-browser-qa/article-1440.png` and `article-375.png`.
- Next-generated TypeScript configuration edits in the isolated checkout were excluded; original checkout changes remain untouched.
- Publication verification pending push/deployment.
