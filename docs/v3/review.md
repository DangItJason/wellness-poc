# Comparing the two Panacea journeys

Run `npm run dev` and open `/compare-versions/`. The comparison starts on Coast with V2 on the left and V3 on the right. The baseline is the local membership branch at `2772f5bf2ed205e8a568de3d19ec8f1772b2a829`. The default at `/` is still V1. The five appearance kits remain at `/v2/compare/`.

Use Home, Membership, Results or Find care to move both panes. Each jump reloads the two destinations, so an open dialog or unfinished checkout will close. Full width keeps the live page mounted. Below 900 pixels the V2 and V3 buttons switch between the same two pages. Choose Reset to clear only this tab’s review data and return both pages to Home.

## Walkthrough notes

These are observations from an implementation check on desktop. Every task began on a fresh homepage without the paired controls. Each link, filter selection and browser Back counts as one action. Scrolling is excluded. Other routes are available.

| Task | V2 | V3 | Observation |
| --- | --- | --- | --- |
| Price blood work with two DEXA scans | Become a Member → Build my plan → DEXA | Explore testing → Build my plan → DEXA | Both took three actions and reached $650 a year with VO₂ max unchecked. V2 shows the details fields beside the plan. V3 separates the plan from the form, adding a step if you continue. |
| Compare LDL and read the explanation | Explore sample health → Biochemical markers → Read the related explainer | Understand my results → Blood work → Read the LDL guide | Both took three actions. The sample fell from 126 mg/dL on June 3 to 118 mg/dL on December 3, 2026. V2 shows the earlier reading on the chart and puts the guide below the context. V3 identifies Jo Ann as fictional and shows the earlier reading and guide beside the latest value. |
| Find a primary care practice, then a VO₂ test | Healthy Living Resources submenu → Care Directory → Primary care → Lake House Primary Care → Back → Looking for a test? → VO₂ testing | Find care → Primary care → Lake House Primary Care → Testing locations → VO₂ max | Both reached the fictional Lakeview Performance Lab. V2 took seven actions along this route. V3 took five, with a direct link from the practice to testing. The V2 homepage also has a care link below the hero. |

V3 gives less homepage space to browsing the library and the pillars. They are available through Library & more, the mobile menu and the footer. These walkthroughs do not establish which version visitors prefer.

## Implementation and verification

- V2 and V3 share the route components in `src/v2/App.tsx`, the measurement and directory data, membership stories, service rows and checkout. The V3 shell, pages, navigation and metadata live in `src/v3/`.
- The host uses two same-origin frames. The frame identity scopes all comparison storage to separate session keys. Review V2 opens full reports inside the pane. Standalone V2 keeps its new-tab behavior.
- Selected reports and directory filters live in the URL. Short return paths and marker searches travel with the browser history entry. Imported samples remain separate from the built-in series even on matching dates. Use synthetic JSON only. No checkout or enrollment service is connected.
- Run `npm run test:fixtures`, `npm test` and `BASE_PATH=/wellness-poc/ npm run build`. Serve that build with `BASE_PATH=/wellness-poc/ npm run preview` and load `/wellness-poc/compare-versions/`.
- Local checks on December 27, 2026 passed all 12 fixture and metadata tests, the base-path build, and HTTP checks for all 117 index pages including the root. The standalone Playwright runner stopped before assertions on all 77 cases because macOS blocked browser launch. The automated accessibility suite remains unverified.
- In-app browser checks covered the six journeys, phone and laptop controls, keyboard navigation, modal focus, test checkout, reduced motion, marker search, JSON import, returns, filters, bookmarks and reset. Nineteen V3 routes were checked at 320, 390, 768 and 1280 pixels. A separate simulated DOM check covered the six journeys and comparison storage.
