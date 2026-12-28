# Reviewing Panacea’s membership homepage

Run `npm run dev` and open [V3](http://127.0.0.1:5173/v3/) or the [live comparison](http://127.0.0.1:5173/compare-versions/) on the port Vite prints. Use fictional information only. The previous V3 is recoverable at `76ba20230ab602606179f2dbaa0ad69b21aa6e1f` on `feature/panacea-v3-comparison`.

## A first visit

Start each task at `/v3/`. On a phone, open **Menu** for the two section links and **Results**.

| Task | What to try | What to check |
| --- | --- | --- |
| Price the membership | Explore membership → Build my plan → DEXA | The $400 offer covers two blood panels and directory access. Both add-ons start unchecked. DEXA alone brings the total to $650. Adding VO₂ max brings it to $900. Each $250 annual add-on covers two appointments. |
| Explore the tests | What we test → ApoB → browser Back → See all tests | ApoB opens its included panel entry. Back returns focus to ApoB at the same position. All tests opens a blank search with the full menu expanded. Search for TSH to see the clinician-requested group. |
| Follow a change | See how a change in LDL looks → Read the LDL guide → Back twice | Jo Ann’s fictional LDL was 126 mg/dL on June 3 and 118 mg/dL on December 3, 2026. Back returns to the guide link, then to the homepage example. The report also links directly back to What we test. |
| Choose a practice | Find a doctor → Find a primary care doctor → Mira Chen, MD → Preview sharing | The directory starts on Primary care. The preview starts with Birch Family Practice. Change the recipient, expand Choose results and deselect LDL. Both LDL readings disappear. Cancel returns focus to the trigger. |
| Start from a report | Results → DEXA scan → select June 3, 2026 → Preview sharing | The preview starts with that date and report. Escape and browser Back dismiss it. The original report selection remains intact. |
| Find a test site | Find a primary care doctor → Testing locations → VO₂ max → Clinicians | Lakeview Performance Lab appears in testing locations. Switching back restores the Primary care filter. |
| Check import isolation | Results → Import a sample report → review a synthetic JSON file → Confirm import | The imported view has no sharing action. A report with a matching date cannot overwrite the built-in series. Return to the homepage LDL example to check the original values. |

On the dedicated membership page, try all four photographs and the pause control. Reduced motion starts the slideshow paused. Choosing an add-on through **Find Your Marker** selects just that service in the plan. The library, pillars, resources, glossary, testing locations and saved items are in the menu and footer.

## What the preview represents

- The network is proposed. Practices and reports are fictional. The $400 price excludes practice membership fees and visits. See the [AAFP overview of direct primary care](https://www.aafp.org/practice-operations/practice-and-payment-models/direct-primary-care) for the care model.
- The sharing preview resolves only built-in primary care listings and sample measurements. It excludes profile edits and imported files. There is no send, booking, payment or enrollment service. Closing the preview discards the selection.
- The six groups are a selection from `src/membership-panels.ts`. The menu documents core and extended blood work at both draws. Repeated draws, ratios, estimated filtration, optional scans and clinician-requested A1c, TSH and urinalysis do not establish a count of unique included assays. The material does not substantiate a 160+ test total or a disease count.
- The LDL example gives a question to discuss with a clinician. A change alone cannot establish a diagnosis. See [MedlinePlus on interpreting lab results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Compare the two versions

V2 remains on the left with its existing membership experience. V3 is on the right. Both start on Coast. V1 remains the default at `/` and the five V2 appearance kits are at `/v2/compare/`.

1. Open ApoB in V3. Navigate V2 to its library and enter a search. Close ApoB. The left pane should retain the library search. Scroll each side independently.
2. Use **Full width**, then return to both panes. Below 900 px, switch between V2 and V3. Both pages remain mounted.
3. Use **Find care** to open both directories. Save Lake House on one side. Use a paired jump and return. Only that side should show the saved listing.
4. **Reset** clears this tab’s comparison data and returns both panes home. Standalone saved items and appearance preferences are separate.

Paired jumps remount both destinations, closing unfinished dialogs. Each frame has its own review storage prefix. The shared browser history means an explicit close in one frame must leave a newer navigation in the other frame alone.

## Visual checks

The [Function Health homepage](https://www.functionhealth.com/) was inspected at desktop and phone widths for the opening composition, ruled grid and numbered panels. Panacea uses its existing swimmer and conversation photographs, Coast colors, Fraunces and Manrope. The still hero leaves room for a right-weighted swimmer, including in the unusually tall comparison pane.

At 1280 × 720, the photo fills the opening screen. The navigation starts about 4.5% from either edge. The 68 px headline aligns with the left side of the button at 7%, and the three facts share its bottom edge. On phones, the headline breaks after “life.” and the facts move below the photo. The lab grid changes from three columns to two at 960 px, then to one at 540 px. The numbered panels stack below 760 px.

## Verification on December 27, 2026

- `npm run test:fixtures` passed 13 of 13 fixture and metadata tests. The marker test resolves every visible entry against the included panel rows.
- `BASE_PATH=/wellness-poc/ npm run build` passed TypeScript, Vite and prerendering. Vite reported a large JavaScript chunk and ignored dependency directives. Serve with `BASE_PATH=/wellness-poc/ npm run preview` and open `/wellness-poc/v3/` or `/wellness-poc/compare-versions/`. All 117 served index documents, including 46 V3 routes, matched their built files over HTTP. The main script, stylesheet, favicon and three homepage images also matched.
- `npm test` discovered 85 Playwright cases. macOS denied Chromium’s Mach port registration during launch. None reached browser assertions. Rerun the full suite on a host that permits Playwright to launch Chromium.
- In-app browser checks covered the table above, reduced motion, keyboard focus, anchor offsets, direct refresh, menu dismissal, comparison switching and storage. A synthetic import of 121.25 mg/dL on December 3 left the 118 mg/dL sample intact. Monitoring the sharing controls and Cancel showed no network requests.
- Fourteen V3 pages were checked at 320, 390, 768, 1280 and 1440 px. Each had one H1 and no horizontal overflow. The hero action remained visible at 320 × 568. Focused axe checks detected no violations on the desktop and phone homepage, desktop sharing preview and phone marker dialog. Contrast over photography was reviewed visually. These checks do not establish full accessibility compliance.
