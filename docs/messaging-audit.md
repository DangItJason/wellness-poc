# Messaging audit and scope record

December 6, 2026. Baseline: public site and repository commit `7b1eae9`. Diagnosis presented before source changes.

## Inputs inspected

Live homepage, membership destination, education and assessment journeys; all route definitions, shared layout/UI, twelve article slots, five complete articles, three assessment descriptions, fictional reports, tests, deployment workflow, and README. Read Brand-Identity-Kit.md v1.0 (2026-12-06), Reference-Brand-Design-Handoff.md, and the textual research in Vuori-Function-Health-Oura-Study.html from the earlier local task. Inspected the original “Create Wellness POC Prompt” planning conversation and the recent editorial-guide/category-post task records. No standalone Wellness-POC-Product-Brief.md or Wellness-POC-Build-Prompt.md attachment was accessible in the searched project/local files; the original conversation confirms their scope but does not expose their full contents. No separate final approval record for the identity kit was found. The kit labels its values as proposals. Retain the deployed visual identity as explicitly requested; use the kit's writing principles.

Current instructions resolve earlier conflicts: initial audience around 55–65; useful real prose replaces lorem ipsum; membership remains informational; DEXA scan is the correct term. No connection to Rhythm Home Care is inferred.

## Retain

Calm editorial presentation, education as an independent entry point, functional search/save/read journeys, readable tables and charts, neutral result changes, meaningful image descriptions, accurate DEXA composition arithmetic, and the five recently published articles' real questions and visible citations.

## Five consequential weaknesses

1. Company category and audience are obscured by interchangeable lifestyle language.
2. Current education, fictional demonstrations, and proposed care appear too similar; “Become a member” overstates its destination.
3. Seven unfinished articles undermine the journal's value and credibility.
4. Repeated “a little,” “clearer picture,” and “context” language takes space without advancing the explanation; even useful articles repeatedly explain that ordinary suggestions are editorial.
5. Clinical-sounding vocabulary, generic metadata, and missing company/FAQ explanation leave visitors to infer operational facts.

| Location | Actual baseline example | Diagnosis | Action |
|---|---|---|---|
| Hero | “More life. More you.” | Appealing rhythm, no category or purpose | “Keep doing what matters.” paired with an explicit healthy-aging introduction |
| Introduction | “A considered approach to healthy living… the idea of continuing care” | Abstract company description | State audience, today's education, and development status |
| Journal | “A little knowledge. A new perspective.” | Adds atmosphere, not content value | Name strength, rest, and everyday health; explain article usefulness |
| Membership | “Become a member” | Enrollment implied, information delivered | “Explore membership”; retain destination |
| Care page | “A proposed DPC-style model” | Internal model language without commercial terms | Explain intended relationship; visibly separate proposed service and current access |
| Unfinished article | “Numeri narrant, tempus docet.” / Latin body | Layout specimen, not education | Complete a DEXA scan explainer with sources and appropriate limits |
| Results navigation | “My Health” | Could suggest personal records | “Sample results”; keep existing route and mechanics |
| Metadata | One generic description on every route | Pages cannot introduce their distinct purpose | Shared route-specific titles/descriptions in static entry files and client navigation |

## Coverage and journeys

| Route/component | Purpose / reader question | Next action |
|---|---|---|
| `/` | What is this company, and is it relevant to my life? | Read education; explore assessment guides or proposed membership |
| Homepage company section | What is the ambition and what exists now? | Education or membership information |
| `/learn` and five topic filters | What can I learn here? | Filter/search, read, save locally, load more |
| Twelve `/learn/:slug` pages | One concrete question per article | Table of contents, relevant related reading; no obligatory sales CTA |
| `/assessments` | What do these tests measure? | Choose one of three guides |
| Three `/assessments/:type` pages | What is measured, what are its limits, what does the demo show? | Sample report or related education |
| `/my-health` | What does a sample history look like? | Open a fictional report |
| Three `/my-health/:type` pages | How do I inspect a value and compare dates? | Date/metric selection, table, related explainer |
| `/primary-care` and FAQ content | What is the membership idea, and can I join? | Free education or assessment information; no enrollment |
| Header/mobile/footer | Where can I go? | Learn, Assessments, Sample results, Explore membership |
| Search/save/empty/error states | How do I find or return to something? | Search, clear filters, save locally, recover from 404 |
| Titles/descriptions/alt text | What is this page/image for? | Accurate orientation without service or clinical claims |

No standalone About page, FAQ page, contact form, enrollment form, or CMS exists. Company explanation and FAQs belong in the existing homepage and membership page. No new service functionality is necessary.

## Fact and assumption register

**Confirmed by current instructions:** healthy-aging ambition; initial audience 55–65 with wider long-term scope; education as a valuable entry point; assessment concepts; informational membership destination.

**Implemented prototype:** public articles, local bookmarks, filters/search, fictional blood/VO₂ max/DEXA histories; no backend, account, clinical service, enrollment, payment, booking, messaging, or real records.

**Planned only:** membership, continuing support, possible ongoing primary-care relationship, evolving services as needs change. These are not commitments to provide a particular benefit.

**Unresolved:** permanent company name; clinical entity and licensed service scope; responsible providers and locations; assessment availability, ordering, interpretation, and follow-up; membership inclusions, prices, launch date, eligibility, access cadence; DPC structure, insurance and HSA/FSA treatment; actual article authorship/review beyond disclosed AI drafting; approval status of the separate visual kit. Narrow public copy avoids claiming these facts. They do not block this educational POC revision, but require business confirmation before a commercial launch.

## Subsequent direction: production presentation

The user requested that the application read as a production experience and authorized deployment. That direction supersedes the initial public concept/development labels. The revision removes those labels from marketing, membership, assessment, footer, and metadata copy; reorients membership around its philosophy; and uses concise illustrative-data labeling in the report journey. Business facts in the internal register remain unresolved. No clinician availability, pricing, benefit, or enrollment capability was invented.

## Audience correction: current direction

The user found the experience too focused on a 65-year-old anticipating a medical event or physical discomfort, and requested the same core message for a broader audience, approximately 25–45. This explicit direction supersedes the original audience assumption above. The strongest elements remain “Keep doing what matters,” practical education, understandable measurements, and calm visual presentation. The main problem was the cumulative emphasis on preservation: “healthy aging,” “active and independent,” shopping, stairs, and keeping familiar routines. The offer itself is unchanged.

| Location | Previous wording | Applied direction |
|---|---|---|
| Homepage category | Healthy aging, on your terms | Health for the life you live |
| Company introduction | A healthy-aging platform…active and independent | Health and well-being…feel strong, stay active, and make informed choices |
| Company story | Strength to carry the shopping…Confidence on the stairs | Strength for a new challenge…workouts, workday, and plans with friends |
| Membership | Travel, work in the garden, or keep a familiar routine | Work and workouts, sleep, travel, and trying something new |
| Education | Healthy aging begins with what matters to you | Long-term health begins with what matters to you |

Six articles received revisions to their framing, examples, or evidence. The nutrition and balance articles now cite guidance applicable to adults generally instead of presenting older-adult recommendations to a younger audience. Age is not a public eligibility requirement. Jane Doe is 35. Existing unresolved operational facts and information-only membership destination remain unchanged. No new service or outcome claim was introduced.

## Specificity audit: non-blog pages

The site repeated lifestyle benefits without naming the health subjects or report functions. “What matters to you,” “a clearer way forward,” and “useful understanding” created length without helping readers identify the offer. The strongest material was already the concrete assessment and biomarker content. Bring that specificity into marketing and interface copy; keep the broader adult audience and established design.

| Location | Before | After |
|---|---|---|
| Homepage | Keep doing what matters | Know your health data |
| Introduction | A health and well-being platform…feel strong, stay active | Understand blood biomarkers, cardiorespiratory fitness, and body composition |
| Membership | Support for the life you want to live | Metabolic health. Fitness. Recovery. |
| Assessment content | What it measures. What it leaves open. | Measurement methods. Report details. |
| Member history | A year in perspective | Assessment timeline |

Updated homepage, company section, membership and FAQs, assessment hub and all three guides, report orientation, Jane’s overview, journal landing-page headings, shared footer/mobile menu, and metadata. Article content and template were explicitly preserved. Biomarker modal guides were already specific and were left intact.

Evidence rechecked: ATS cardiopulmonary exercise testing (gas exchange, treadmill/cycle protocols, effort and health context); University of Virginia VO₂ max (definition and cardiorespiratory fitness); ISCD adult positions (body-composition reporting, positioning and comparability, DXA terminology); MedlinePlus interpreting lab results (reference ranges and clinical context). Existing source links remain on assessment pages. These sources do not substantiate any company-delivered clinical service. The earlier unresolved membership and service facts still apply.

Verification: production build and both fixture checks passed. All 28 browser checks passed, including responsive layouts, navigation, metadata, article pages, and biomarker guide accessibility. Manually reviewed the revised homepage and membership layout on desktop and the homepage and DEXA guide on mobile. Hash comparison confirmed that article data, the article index, and the article-page template remained unchanged.

## Membership directory clarification

The previous membership copy named health topics but did not explain a membership model. The user approved a DPC-style directory direction. Added a homepage introduction, membership explanation, practice-comparison criteria, and FAQs on insurance and assessment inclusions. Source: AAFP, “Direct primary care: What to know,” checked December 6, 2026. The page remains informational. Practice listings, directory-search behavior, provider participation, enrollment, pricing, and included clinical services are not established by this copy decision. No blog content changed.


## Copy restoration — December 7, 2026

At Jason’s request, restored the marketing language from `7b1eae9`, including the homepage headline “More life. More you.”, its supporting copy and sections, the journal introduction, assessment introductions and descriptions, the primary-care introduction, and shared brand language. Retained Panacea, completed article content and captions, Jane Doe’s profile, all eight biomarker guides, sourced assessment context, the later DPC directory details and FAQ, and report interactions. Updated route metadata and existing navigation expectations to match.
