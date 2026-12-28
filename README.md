# Panacea

A responsive, public concept built around editorial education, assessments, and contextual sample results. The company name is **Panacea**, chosen by Jason on December 7, 2026.

## Open

Live V1 (default): https://dangitjason.com/wellness-poc/

V2: https://dangitjason.com/wellness-poc/v2/?kit=coast

Appearance comparison: https://dangitjason.com/wellness-poc/v2/compare/?kit=coast

V3: https://dangitjason.com/wellness-poc/v3/

## Switching versions

Select V1, V2 or V3 in the header. On narrow phones, V3 keeps the switch in **Menu**. Shared pages keep their place. Version-specific imports and fictional story excerpts lead to the destination’s results overview. The two live comparison panes stay fixed to V2 and V3.

Open `/compare-versions/` for the live side-by-side comparison, or `/v3/` for the standalone Coast experience. See [the review notes](docs/v3/review.md) for membership, marker and sample sharing walkthroughs, storage boundaries, build steps and test coverage.

## Membership

The shared annual offer opens at `/membership`, `/v2/membership` and `/v3/membership`. Two blood panels and year-round care directory access form the base. VO₂ max and DEXA are independent add-ons with two tests each. Edit the illustrative annual rates in `src/MembershipCheckout.tsx`. Each marker dialog in `src/Membership.tsx` links to the full sample report and compares the last two fictional readings. The searchable panel menu uses `src/membership-panels.ts`.

Checkout is a local demonstration using a fixed test card. Form entries live in component memory and clear on close. No payment, enrollment, or scheduling service is connected. Use fictional information only. The Quest Diagnostics logo in `public/images/quest.jpg` comes from the [Quest Diagnostics site header](https://s7d6.scene7.com/is/image/questdiagnostics/Quest-Diagnostics-RGB-gradient?$corp-header-logo$).

## Version 2

V2 adds a topic-based knowledge library, Jo Ann’s editable fictional health profile, contextual blood/DXA/fitness reports, structured JSON import with review and removal, and sample care and food directories. Five complete appearance kits share the same data, routes and working state. V1 remains available at all existing URLs.

See [the V2 handoff](docs/v2/HANDOFF.md) for architecture, theme tokens, actual versus simulated capabilities, evidence and verification. [The evidence record](docs/v2/evidence.json) separates reference guidance from synthetic patient data. Sample report formats are in `public/reports/`.

The sections below describe the preserved V1 features.

## Run locally

Requires Node.js 24 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:5173. Build with `npm run build`; serve the build with `npm run preview`. If your local npm cache has permission problems, use `npm ci --cache /tmp/wellness-npm-cache`.

## What works

- Twelve complete sourced educational articles across five topics. Featured stories, composed search/topic/saved filters, URL discovery state, Load more, persistent bookmarks, related reading, actual section anchors, and body-based reading progress.
- Blood tests, VO₂ max, and DEXA scan information pages, with distinct sample report views.
- Date selection, biomarker search and selection, DEXA metric selection, neutral numerical changes, accessible charts and tabular histories. All reports use a single fixture source.
- DEXA body-composition totals and body-fat percentages derived from component masses. Bone mineral content is correctly distinguished from bone mineral density.
- The annual membership page links to a separate primary care guide at `/primary-care`.
- Phone navigation, focus handling, reduced motion, image fallbacks, storage error handling, and intentional not-found pages.

## Editing

| Change                                      | File                                                       |
| ------------------------------------------- | ---------------------------------------------------------- |
| Brand name                                  | `src/config.ts` (`BRAND`)                                  |
| Palette, spacing, type, responsive styles   | `src/styles.css`                                           |
| Article metadata, content blocks, relations | `src/data/articles.ts` and `src/data/editorial-posts.json` |
| Assessment definitions and sample results   | `src/data/results.ts`                                      |
| Shared article renderer and discovery       | `src/pages-editorial.tsx`                                  |
| Results and chart renderer                  | `src/pages-results.tsx`                                    |
| Homepage, assessments, primary care         | `src/pages-main.tsx`                                       |

Article reading time is computed from actual content at **220 words per minute**, rounded up. Content blocks are separate from the reusable renderer. The dates are demonstration observations, not a testing schedule. All V1 health measurements are fictional; V1 does not supply interpretation thresholds or treatment advice. V2 separately labels sourced screening thresholds and does not calculate a personal treatment goal.

## Checks and deployment

```sh
npm run test:fixtures
npx playwright install chromium
npm test
npm run build
```

The GitHub Actions workflow runs fixture checks, browser journeys, accessibility checks, and responsive checks before publishing. Browser screenshots and a report are retained as the `browser-verification` artifact. The site rebuilds from `main`.

The Vite build is configured with `BASE_PATH=/wellness-poc/` for GitHub Pages. `scripts/prerender.mjs` creates static entry files for every known route, so shared article/results links load and refresh with HTTP 200. This generates route entry points, not server-rendered article HTML. Unknown paths use the intentional 404 shell.

## Deliberate limits

This is a frontend POC with twelve AI-drafted, source-checked educational posts (not clinically reviewed) and deterministic fictional results. Saved articles are stored on the current browser only. There is no backend, authentication, medical service, or enrollment flow. The public GitHub Pages demo and its source can be viewed by anyone with their URLs.

See `docs/design-notes.md` for the visual rationale and `docs/asset-sources.json` plus `docs/licenses/` for asset provenance and font notices.

All twelve articles preserve the existing slugs and saved-article IDs. Sources are linked beside claims and annotated at the end. `docs/editorial-review.json` records learning outcomes, body word counts, claim sources, and remaining clinical-review requirements. “All topics” is a combined view, not a sixth category. Reading time includes visible headings, body, lists, and source labels; body counts in the review record exclude the sources section. Assessment invitations are optional per article.

## Messaging and editorial maintenance

Use [the adopted messaging standard](docs/messaging-standard.md) for all new copy. [The audit and scope register](docs/messaging-audit.md) records source authority, page purposes, and unresolved business facts. [The health-source record](docs/health-sources.json) connects claims to sources. Route-specific titles and descriptions are maintained in `src/metadata.ts` and emitted into each static entry page as well as applied during navigation. Stable article URLs and saved IDs are preserved.
