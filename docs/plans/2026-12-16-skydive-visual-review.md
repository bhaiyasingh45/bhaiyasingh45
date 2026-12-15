# Skydive article visual review

## Goal
The user rejected the text-heavy launch article and supplied a replacement outline, asking that readers understand all major product angles quickly. Prepare changes for review. After reviewing the result, the author explicitly authorized committing and pushing this batch to `main` in `bhaiyasingh45/bhaiyasingh45` on 16 December 2026.

## Design and editorial plan
Use the existing Manrope/DM Sans site fonts, white (#ffffff), slate (#172033), muted text (#526176), blue (#2459a9), teal (#087f8c), pale blue (#edf4fc) and border (#d6e0ec). Keep the article within the site's 1160px desktop frame. Use an introduction beside official launch artwork, a compact product overview, two labelled workflow tracks, a feature grid, a true-scale benchmark chart, qualitative startup exposure disclosures, opportunity tiles and a limitations checklist. On mobile, stack each comparison without horizontal scrolling. Keep visible copy under about 1,000 words; put optional category detail in native disclosures. No autonomous animation.

Review: the earlier narrow paragraph column, scrolling benchmark table and duplicated explorer/category notes slowed scanning. Replace those with one comparison per question and native disclosures that work without JavaScript. Use no numerical startup risk scores and no universal ‘all apps’ or guaranteed productivity claims. Do not equate chat, agents and Skydive as mutually exclusive product categories.

## Changes
- Adopt the user's ‘From AI assistants to AI operators’ framing, with brief editorial context.
- Include product overview, capabilities, conceptual interaction shift, speed caveats, startup exposure, opportunities, industry response and limitations.
- Replace the startup client island plus repeated fallback with one server-rendered native disclosure list.
- Preserve official images, sources, discovery, social metadata, structured data and existing reactions.
- Update both README files, CHANGELOG and AGENTS; add ADR 0017 because this reverses the client-explorer decision.

## Validation
- `npm run lint` and `npm run build`: passed. Article prerendered successfully; no dependencies added.
- Isolated Chrome at 1440, 768, 375 and 320px: passed image loading, all eight native disclosures by keyboard, no section/page overflow and no runtime errors. Reduced motion enabled.
- Main reading path measured at 800 visible words before expanding optional details, including captions and editorial notes.
- Timing chart measured at the intended 2/11 bar-width ratio; both workflow tracks stay visible without horizontal scrolling.
- JavaScript disabled at 375px: both tracks, chart and all eight disclosures available.
- Shared writing listing displays the updated article title.
- Desktop opening and phone comparison screenshots visually reviewed. Screenshots: `/tmp/skydive-browser-qa/review-top-1440.png`, `review-comparison-375.png`, `review-full-1440.png`, `review-full-375.png`.
- Next-generated configuration edits excluded from this change. Original checkout and its pre-existing changes untouched.
- Primary launch and Help Center sources rechecked 15 December 2026. Timings remain vendor claims; exposure/opportunities remain editorial assessments.
- Initially prepared locally for review. Subsequent authorization to commit/push to `main` is recorded below.

## Named-company table and animated workflows follow-up

The author requested actual company/product names in a visible table instead of dropdowns, then explicitly requested five animated containers with three or four task rows showing an agent operating software.

- Verify examples against official sites: Browser Use, Skyvern, UiPath, Automation Anywhere, Wispr Flow, Superwhisper, WalkMe, Whatfix, Zapier, Make, Lindy, Relevance AI, Harvey and Abridge. Checked 16 December 2026. MultiOn now redirects to AGI, Inc.; do not repeat the older label from the supplied example. Browser agents and dictation products have narrower scope than desktop computer control.
- Display all names and category impact reasoning in a semantic three-column table; reflow into labelled rows on phones. No company-specific probability or risk score.
- Add one small client island showing five fictional tasks in animated app windows: email, spreadsheet, calendar, presentation and design. Each contains a mini workspace plus four workflow steps and a moving cursor.
- Add global pause/play and manual step, default still mode for reduced motion, pause outside the viewport/background tab, and readable server-rendered examples. Clearly label as illustrative rather than actual product footage or access to the reader’s device.
- Keep the official video as a source link; no external embedded player or additional dependency. These additions supersede the earlier plan’s static-only and seven-disclosure choices.

Follow-up validation:
- Lint and production build passed after adding the table and animation. No dependency changes.
- Isolated Chrome at 1440, 768, 375 and 320px passed: five task windows, 20 steps, reduced-motion stills, keyboard/manual advance, all 14 named-company links visible, no startup dropdowns and no section/page overflow or runtime errors.
- Motion checks passed: automatic advance while in view, pause freezes state, play resumes and scrolling offscreen stops the timer.
- JavaScript disabled: five readable examples and every named company remain available.
- Visually inspected desktop task windows and mobile table. Corrected the spreadsheet request to match its two data rows; changed the original presentation state to an actual line-chart illustration before the bar-chart state.
- Final browser checks rerun after those corrections. Screenshots saved at `/tmp/skydive-browser-qa/workflows-1440.png` and `company-table-375.png` (other tested widths also captured).
- Next-generated TypeScript configuration edits excluded again. The author subsequently authorized committing and pushing the reviewed batch to `main`.

The 800-word and eight-disclosure measurements above refer to the earlier local review, before the requested visible table and five task windows.

## Authorized release

- User instruction: “commitn snd push to main”; repository confirmed as `https://github.com/bhaiyasingh45/bhaiyasingh45`.
- Remote main rechecked: `339130c`; no intervening remote commits. Source and documentation will be committed as separate logical concerns, then pushed to main.
- Original checkout’s pre-existing changes are excluded: `CHANGELOG.md`, `README.md`, `website/README.md`, `website/next-env.d.ts`, `website/tsconfig.json`, `.gitignore`, `docs/adr/0006-repository-wide-ignore-rules.md`, `docs/plans/2026-12-01-repository-ignore-rules.md`. Article documentation is edited independently in the isolated worktree.
- Hosted deployment verification follows the push; local validation above is complete.
