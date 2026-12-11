# Panacea V2

December 11, 2026

V2 adds connected learning, personal health context and discovery alongside the preserved V1. The published baseline was `a426b7e` in `DangItJason/wellness-poc`; the December 8 handoff described a separate, unmerged preview. V1's article content, synthetic history, routes and default home entry are retained. The deliberate V1 addition is the version switch.

## Product structure

| Intention | Routes and working behavior                                                                                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Learn     | `/v2/learn`: topic, format, search and saved filters; DXA/DEXA and LDL synonym handling; twelve existing finished guides, three new measurement explainers, glossary, source links and purposeful links into reports.          |
| My Health | `/v2/my-health`: Jo Ann, 52, Burlington, Vermont; editable fictional profile; six blood biomarkers; whole-body DXA and lumbar-spine density; measured treadmill VO₂peak; three sample dates and imported reports.              |
| Import    | `/v2/my-health/import`: actual JSON file reading, three sample formats, manual entry, recognized-field review, missing-unit and numeric validation, exclusions, confirmation, provenance, dashboard updates and removal/reset. |
| Find Care | `/v2/find-care`: four fictional Vermont records; discipline, location, visit format, new-patient and insurance-information filters; persistent shortlist; practice/clinician details and a care checklist.                     |
| Resources | `/v2/resources`: distinct ingredient education and food directories, browse/detail experiences, food preferences and pickup/delivery filters.                                                                                  |
| Compare   | `/v2/compare`: the same heading, paragraph, action, result, chart scale and photograph in every kit.                                                                                                                           |

Existing public paths continue to open V1. `/v2` explicitly opens V2. Equivalent pages are retained when switching versions; new V2-only destinations fall back to V1 home. BrowserRouter retains the deployment basename. The production export contains 61 static deep-link entries and a 404 fallback. Supported page links include the chosen `?kit=coast` (or other kit) parameter. Explicit kit URLs override the remembered preference. Refresh and browser history use the URL.

## Recommended direction and reference interpretation

**Coast is the recommended default.** It combines an inviting serif, warm paper, strong green text, and a quiet landscape with useful information density. It is a comfortable entry into both education and analytical pages. This is a creative interpretation, not a measured user preference.

[Vuori](https://vuoriclothing.com/pages/our-story) suggests ease, ordinary movement and life outside a workout. [Oura](https://ouraring.com/) suggests clear language around measurements and careful progressive disclosure. [Life Time](https://www.lifetime.life/) suggests an inviting environment and a connected range of everyday activities. Panacea uses original composition and licensed stock photography, rather than their logos or product images.

[Bryan Johnson’s protocol](https://protocol.bryanjohnson.com/) and [published protocol](https://blueprint.bryanjohnson.com/blogs/news/bryan-johnsons-protocol) provide useful structural ideas: named subjects, section navigation, measurements and access to deeper detail. Their personal regimen is not used as clinical evidence or generalized advice.

## Reusable appearance system

| Kit        | Background / surface  | Text / accent         | Display type                  | Composition                                                      |
| ---------- | --------------------- | --------------------- | ----------------------------- | ---------------------------------------------------------------- |
| Coast      | `#f7f5ee` / `#fffef9` | `#243f35` / `#31584c` | Fraunces Variable, weight 400 | Open split hero, landscape crop, 5 px surfaces.                  |
| Garden     | `#f2f5eb` / `#fbfdf6` | `#2e402b` / `#36502b` | Georgia, weight 400           | Narrower editorial layout, arched portrait crop, 18 px surfaces. |
| Mineral    | `#f1eeea` / `#faf9f6` | `#37342e` / `#51483f` | Arial/Helvetica, weight 400   | Two-column introduction above a broad image, square geometry.    |
| Daylight   | `#fff5e9` / `#fffaf3` | `#593724` / `#83482e` | Fraunces Variable, weight 550 | Expressive headline, sculpted rounded crop, 24 px surfaces.      |
| Stillwater | `#f0f5f5` / `#fcffff` | `#24424d` / `#285666` | Manrope Variable, weight 500  | Balanced color-field split, cleaner data panels, 12 px surfaces. |

Body typography is locally hosted Manrope Variable with system sans fallbacks. Fraunces and Manrope ship under their existing OFL license files. Georgia and Arial use dependable system fallbacks. V2 tokens are scoped to `.panacea-v2` and nested comparison tiles in `src/v2/styles.css`; they cannot recolor V1. Tokens cover backgrounds, surfaces, text, muted text, accent, borders, type, spacing, radii, chart lines, focus, warning and error colors. Warning/error meanings remain fixed. Reduced-motion preferences remove transitions.

Shared components and one data model serve every kit. A style change updates the URL and presentation without replacing page state. Image dimensions are reserved; fonts are self-hosted. Links carry appearance explicitly, so navigation and refresh render the intended kit without first rendering another kit.

## Context and data boundaries

`src/v2/model.ts` holds synthetic fixtures, recognized measurements, import validation and interpretation helpers. `docs/v2/evidence.json` records sources, thresholds, populations and limits, separate from synthetic results. Age is calculated at each measurement date. No population distributions or demographic percentiles are manufactured; no PREVENT equation or universal wellness score is implemented. DXA scores remain as reported, without recalculation from profile fields. Imported results are charted separately because method comparability to the sample history is not established.

| Profile field                                                                                    | Actual effect                                                                                                    |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Name and date of birth                                                                           | Personal context label and age at each measurement.                                                              |
| Menopausal context                                                                               | Explains applicable T-score/Z-score considerations. No diagnosis or changed score.                               |
| Medicines and family history                                                                     | Names known/missing information in the result discussion.                                                        |
| Location and exact insurance plan/network                                                        | Shown in discovery context; directory geography remains explicitly limited to Vermont. No plan match is claimed. |
| Food preference                                                                                  | Initial food-directory filter.                                                                                   |
| Food allergies                                                                                   | A visible reminder to confirm ingredients and cross-contact; no allergen-free assurance.                         |
| Sex, ancestry, diagnoses, blood pressure, height, weight, smoking, diet/activity/sleep and goals | Captured as optional sample context/reflection. No risk equation or threshold adjustment uses them.              |

Appearance and saved-item preferences use separate localStorage keys. Fictional profile, import drafts and reports use sessionStorage. Files are processed in the browser and are not uploaded. No analytics, clinical record system, authentication or health-data backend is added. The POC explicitly asks for synthetic information only.

The three documented downloadable JSON examples are in `public/reports/`. Missing units stay unresolved until corrected or excluded; labels do not convert values. Unsupported PDF/image files never become unrelated demo reports. An import with the same report date and assessment type replaces the prior demo import. Original sample history stays available. Report removal and sample-data reset are available.

## Implemented and simulated capabilities

Working: routes, five appearances, comparison, search, filters, saved items, editable sample profile, result selection, dates, contextual explanations, accessible native dialogs, table alternatives, actual structured import, removal/reset and responsive layouts.

Simulated: all patient measurements, providers, practice details, insurance status and food vendors. Ingredient guides describe ingredients rather than branded products. No booking, provider contact, appointments, payments, prescription fulfillment or operational membership is claimed. Clinical review is not claimed.

## Remaining founder decisions

Choose the leading visual direction after trying the same journeys in all five. Confirm the first real care geography and provider-verification process. Decide the platform’s membership benefits, price and relationship to a separate practice agreement. General PDF extraction, clinical content review and production health-data infrastructure remain later product work.

## Verification

The TypeScript/Vite build and eight fixture/model checks pass. All 43 Playwright browser checks passed in the [GitHub Linux verification run](https://github.com/DangItJason/wellness-poc/actions/runs/48848066230), including the preserved V1 journeys and V2 import, search, filters, profile, version links and keyboard behavior. Each of the five kits was checked at 320, 390, 768 and 1440 px across fifteen V2 screens, with automated WCAG A/AA scans on home, blood results, care directory and import. These checks do not establish clinical validation or real-world usability.

Visible browser checks also inspected the published V1 baseline, the five visual directions, report context and import, plus 75 mobile and 35 desktop page/kit combinations. A narrow-screen fitness heading overflow, V1 header crowding and dialog focus-return issues discovered in the first run were fixed. Task-critical units, dates and mobile chart labels were enlarged. The production build was served under `/wellness-poc/` to verify static deep links, version switching and dialog focus with the deployment basename. The Mac sandbox prevents launching the automated test browser locally; the full suite therefore ran in GitHub’s Linux runner.

The repository’s existing `Verify and deploy` workflow publishes the merged result to [the existing site](https://dangitjason.com/wellness-poc/). V1 stays the default entry. The V2 entry is `/wellness-poc/v2/?kit=coast`; the comparison entry is `/wellness-poc/v2/compare/?kit=coast`. Deployment status must be checked in GitHub Actions before treating the newest revision as published.

## Profile and Wellness Stack expansion — December 11

The primary groups now use noun phrases: Wellness Stack, Health Library, Health Biomarkers, Care Directory and Wellness Resources. Existing route paths remain stable. Repeated fictional-profile labels are removed from the interface; the footer retains a compact product-preview identity.

The three food vendors now have founding stories, philosophies, hours, pickup/delivery details, FAQs and nine full menu entries. Meals include photography, ingredients, recipe allergens, portion sizes, prices, estimated calories, protein, carbohydrates, fat and fiber. Calories use the general 4/4/9 macronutrient convention; these are illustrative recipe estimates, not laboratory-tested nutritional analysis. Shared-kitchen handling remains explicit. Four care profiles now include biographies, approaches, areas of focus, visit expectations, practice details and FAQs. Jo Ann has a fuller routine and profile.

Movement & Recovery adds three local-resource profiles with session formats, prices, origin stories, access information and FAQs. These records remain prototype fixtures in the source data; no booking integration is introduced.

`/v2/stack` brings selected resources into one personal page. Around Me is a person-centered orbit; My List provides all resource summaries and editable routine notes; Near Home provides a schematic neighborhood with approximate planning distances. The map is not geocoded, live routing, or directions. All three views share the same session-persisted selections and notes. Profile pages can add or remove their resource from the stack. Supplement entries are saved references with dose/timing left unentered, not individualized regimens.

New pure content sources: `profiles.ts`, `movement.ts`, `stack.ts`. All are scoped to V2, and the five appearances share the same records and state.

### Personal context and testing discovery · December 11

- All 12 sample measurements now have explicit invented peer medians and middle-50% bands for women ages 50–54, plus personal explanations, trends, routines, and measurement-specific questions. `illustrativeContext.ts` contains design fixtures, not sourced medical statistics. The visible note explains this and what a future validated dataset must provide. No percentile, clinical target, or ancestry adjustment is calculated. Imported reports and unmatched profiles do not receive these invented comparisons.
- Default Jo Ann profile now includes self-described White / European ancestry; existing session profiles remain intact. Ancestry is displayed as context only. Menopause wording no longer contradicts the profile.
- Result-adjacent update cards lead directly to an assessment-filtered `/v2/resources/testing` directory. Matching article links and a Care Directory cross-link connect education, results, testing, and care. Testing has three prototype practice profiles, sample fees, visit details, method questions, and Wellness Stack saves. No appointment request or live availability is represented.
