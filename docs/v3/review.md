# Reviewing Panacea’s membership homepage

Run `npm run dev` and open [V3](http://127.0.0.1:5173/v3/) or the [live comparison](http://127.0.0.1:5173/compare-versions/) on the port Vite prints. Use fictional information only. The previous V3 is recoverable at `76ba20230ab602606179f2dbaa0ad69b21aa6e1f` on `feature/panacea-v3-comparison`.

## Version switch

V1 is still the default. Choose V3 in the V1 or V2 header. To switch back from V3 use the header, or **Menu** on a phone. Check that a shared report keeps the selected measurement and date, and that a story excerpt opens the other version’s results overview. The comparison panes have their own controls.

## A first visit

Start each task at `/v3/`. On a phone, open **Menu** for the two section links and **Results**.

| Task | What to try | What to check |
| --- | --- | --- |
| Price the membership | Become a member → Build my plan → DEXA | The $400 offer covers two blood panels and directory access. Both add-ons start unchecked. DEXA alone brings the total to $650. Adding VO₂ max brings it to $900. Each $250 annual add-on covers two appointments. |
| Explore the tests | What we test → ApoB → browser Back → See all tests | ApoB opens its included panel entry. Back returns focus to ApoB at the same position. All tests opens a blank search with the full menu expanded. Search for TSH to see the clinician-requested group. |
| Follow a change | See how a change in LDL looks → Read the LDL guide → Back twice | Jo Ann’s fictional LDL was 126 mg/dL on June 3 and 118 mg/dL on December 3, 2026. Back returns to the guide link, then to the homepage example. The report also links directly back to What we test. |
| Choose a practice | Find a doctor → Find a primary care doctor → Mira Chen, MD → Preview sharing | The directory starts on Primary care. The preview starts with Birch Family Practice. Change the recipient, expand Choose results and deselect LDL. Both LDL readings disappear. Cancel returns focus to the trigger. |
| Follow a year of care | Scroll past the doctor section or open `/v3/#prevention`. Select a date, then choose **View blood panel**. | The prior December 2025 reading is 132 mg/dL. The two 2026 panels show 126 and 118. The fictional visit note and report both follow the selection. Browser Back restores focus and the selected date. **Back to Jo Ann’s year** returns to the story. |
| Switch stories | Use the four dots, arrow keys or a horizontal drag on the photo. Choose a June reading and open the linked result, then **Preview sharing**. | The person, measurement, units and date match. The other dates in the dialog belong to the same person. Cancel and go Back. The story stays paused with the same visit selected. |
| Start from a report | Results → DEXA scan → select June 3, 2026 → Preview sharing | The preview starts with that date and report. Escape and browser Back dismiss it. The original report selection remains intact. |
| Find a test site | Find a primary care doctor → Testing locations → VO₂ max → Clinicians | Lakeview Performance Lab appears in testing locations. Switching back restores the Primary care filter. |
| Check import isolation | Results → Import a sample report → review a synthetic JSON file → Confirm import | The imported view has no sharing action. A report with a matching date cannot overwrite the built-in series. Return to the homepage LDL example to check the original values. |

On the dedicated membership page, try all four photographs and the pause control. Reduced motion starts the slideshow paused. Choosing an add-on through **Find Your Marker** selects just that service in the plan. The library, pillars, resources, glossary, testing locations and saved items are in the menu and footer.

## What the preview represents

- The network is proposed. Practices and reports are fictional. The $400 price excludes practice membership fees and visits. See the [AAFP overview of direct primary care](https://www.aafp.org/practice-operations/practice-and-payment-models/direct-primary-care) for the care model.
- The sharing preview resolves only built-in primary care listings and sample measurements. It excludes profile edits and imported files. There is no send, booking, payment or enrollment service. Closing the preview discards the selection.
- The six groups are a selection from `src/membership-panels.ts`. The menu documents core and extended blood work at both draws. Repeated draws, ratios, estimated filtration, optional scans and clinician-requested A1c, TSH and urinalysis do not establish a count of unique included assays. The material does not substantiate a 160+ test total or a disease count.
- The LDL example gives a question to discuss with a clinician. A change alone cannot establish a diagnosis. See [MedlinePlus on interpreting lab results](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Prevention over time

Open `/v3/#prevention` for four fictional stories about ongoing care. Each one starts at the latest reading. Select the earliest date to read the visits in order. December 2025 gives the earlier context for the two measurements in 2026. The photographs illustrate fictional people. These stories are not testimonials.

| Story | What matters to this person | What the doctor remembers | Measurement across the three dates |
| --- | --- | --- | --- |
| Jo Ann · Still hiking at 80 | Saturday hikes with her sister | How the last climb feels | LDL cholesterol, 132 → 126 → 118 mg/dL |
| Minh · Side by side | A 50-mile ride with his brother | The bend he circled on a map | Treadmill VO₂peak, 34.2 → 36.1 → 38.4 mL/kg/min |
| Renée · One more dance | Dancing until the end of her son’s wedding | Why she used to leave lab reports unopened | Fasting plasma glucose, 94 → 101 → 97 mg/dL |
| Daniel · His own harvest | Carrying crates of tomatoes for his neighbors | Which garden jobs are getting harder | DEXA lean soft-tissue mass, 52.2 → 51.6 → 52.1 kg |

Autoplay allows 14 seconds per story while the section is in view. Pause or select a story or date to read at your own pace. Play restarts the rotation. Reduced motion starts paused and removes the transitions. Use Left or Right from the slideshow controls to change stories. The report link keeps the person and date with the current history entry. The matching return link and browser Back both restore the selected visit.

Jo Ann keeps her original sample panel. The other three stories have single-measurement excerpts with invented data in `src/v3/prevention-stories.ts`. Their reports and sharing previews use the measurement definitions and units in `src/v2/model.ts`. No profile edits or imports appear here. VO₂ testing and DEXA are separate add-ons. The exercise report uses a measured treadmill test. Daniel’s scan gives a lean mass estimate, and the visit describes how he handles a task in the garden.

The demo offers no automatic disease surveillance, diagnosis or guarantee of prevention. [MedlinePlus on cholesterol](https://medlineplus.gov/cholesterol.html) gives context for Jo Ann’s LDL example. [NIDDK on diabetes tests](https://www.niddk.nih.gov/health-information/diabetes/overview/tests-diagnosis) explains why Renée and her doctor discuss follow-up after a single result.

## Compare the two versions

V2 remains on the left with its existing membership experience. V3 is on the right. Both start on Coast. V1 remains the default at `/` and the five V2 appearance kits are at `/v2/compare/`.

1. Open ApoB in V3. Navigate V2 to its library and enter a search. Close ApoB. The left pane should retain the library search. Scroll each side independently.
2. Use **Full width**, then return to both panes. Below 900 px, switch between V2 and V3. Both pages remain mounted.
3. Use **Find care** to open both directories. Save Lake House on one side. Use a paired jump and return. Only that side should show the saved listing.
4. **Reset** clears this tab’s comparison data and returns both panes home. Standalone saved items and appearance preferences are separate.

Paired jumps remount both destinations, closing unfinished dialogs. Each frame has its own review storage prefix. The shared browser history means an explicit close in one frame must leave a newer navigation in the other frame alone.

## Visual checks

The [Function Health homepage](https://www.functionhealth.com/) was inspected at desktop and phone widths for the opening composition, ruled grid and numbered panels. Panacea uses its existing swimmer and conversation photographs, Coast colors, Fraunces and Manrope. The closing prevention carousel pairs four original portraits with selectable charts. The still hero leaves room for a right-weighted swimmer, including in the unusually tall comparison pane.

At 1280 × 720, the photo fills the opening screen. The navigation starts about 4.5% from either edge. The 68 px headline aligns with the left side of the button at 7%, and the three facts share its bottom edge. On phones, the headline breaks after “life.” and the facts move below the photo. The lab grid changes from three columns to two at 960 px, then to one at 540 px. The numbered panels stack below 760 px.

## Verification on December 27, 2026

- `npm run test:fixtures` passed 13 of 13 fixture and metadata tests. The marker test resolves every visible entry against the included panel rows.
- `BASE_PATH=/wellness-poc/ npm run build` passed TypeScript, Vite and prerendering. Vite reported a large JavaScript chunk and ignored dependency directives. Serve with `BASE_PATH=/wellness-poc/ npm run preview` and open `/wellness-poc/v3/` or `/wellness-poc/compare-versions/`. All 117 served index documents, including 46 V3 routes, matched their built files over HTTP. The main script, stylesheet, favicon and four homepage images also matched.
- On the initial comparison build, `npm test` discovered 85 Playwright cases. macOS denied Chromium’s Mach port registration during launch. None reached browser assertions. Rerun the full suite on a host that permits Playwright to launch Chromium.
- In-app browser checks covered the table above, reduced motion, keyboard focus, anchor offsets, direct refresh, menu dismissal, comparison switching and storage. A synthetic import of 121.25 mg/dL on December 3 left the 118 mg/dL sample intact. Monitoring the sharing controls and Cancel showed no network requests.
- Fourteen V3 pages were checked at 320, 390, 768, 1280 and 1440 px. Each had one H1 and no horizontal overflow. The hero action remained visible at 320 × 568. Focused axe checks detected no violations on the desktop and phone homepage, desktop sharing preview and phone marker dialog. Contrast over photography was reviewed visually. These checks do not establish full accessibility compliance.
- For the prevention update, the 13 fixture tests, production build, formatting checks and all 117 static documents passed again. The updated Playwright suite lists 87 cases. The new visit flow was exercised in the in-app browser, including direct entry, keyboard selection, all three matching sample reports, return focus and phone layout. Focused axe checks detected no violations on desktop or mobile. Photo contrast was reviewed visually.
- The carousel update passed all 15 fixture tests, formatting, the base-path production build and HTTP checks of all 117 static documents and all four story images. The 89 Playwright tests encountered the same macOS Chromium launch denial before assertions.
- In-app browser checks covered 320, 390, 768, 1280 and 1440 px, all 12 visit notes and report destinations, a report for each person, sharing excerpts, Cancel, return focus, reduced motion, autoplay, pause, keyboard navigation, horizontal pointer drags and comparison pane isolation. Touch hardware was not tested. After keeping chart text at full opacity during transitions, focused axe runs reported no violations at 390 and 1280 px. Contrast over the portraits was also reviewed visually.

## Ridgeline photograph

The built-in image generator created an original illustration of Jo Ann’s fictional story. It was encoded as a 1774 × 887 WebP at quality 85 and saved in [public/images/ridgeline.webp](../../public/images/ridgeline.webp). The person and location in the image are fictional.

<details>
<summary>Generation and framing prompts</summary>

```text
Use case: photorealistic-natural
Asset type: one original editorial lifestyle photograph, extra wide 2:1 landscape, full bleed, no typography.
A realistic athletic 52-year-old woman hikes along a forested Vermont mountain ridge above a lake, paused in a candid moment of pure quiet joy. The camera sees her in relaxed left-facing profile as she looks out toward the distant view with a genuine soft smile and a little breeze catching loose strands of brown and silver hair. Her sunlit shirt is warm oat cream and she has a small faded rust daypack. Natural skin texture and the small creases of a smile, no retouching.
Frame her off-center on the right. Center her head at 74% across the frame and 30% down from the top. Her upper body spans about 60% of the photo height. Her face and pack remain inside the frame with a little room beyond. Preserve very quiet visual space on the left half, mostly a forested hillside in cool shadow and soft foreground pine foliage at the lower edge, deep pine tones. In the center distance, a glimpse of glistening lake and layered misty blue-green forest ridges. A luminous natural scene. Warm copper rim light from the low sun just outside the frame at upper right catches her hair and shirt. A tactile cinematic 35mm film photograph with soft highlight rolloff, fine film grain and rich restrained color. No writing, text, graphics, borders, watermarks, brands, logos, signage or other people.
```

```text
Use case: photorealistic-natural. Input image 1 is the edit target. Preserve this original photograph and all its details, person's face, expression, clothes, lighting and forested scenery. Only change the framing. Pull the camera back by about one third to reveal more of this beautiful Vermont landscape and give the woman's head breathing room above. Maintain a horizontal 2:1 image. Frame her from hips up, with her rust daypack entirely inside the right edge with some scenery beyond. Move the top of her hair down to about 16% below the top edge, with her eyes about 30% down from the top. Maintain the horizontal center of her head at 74% across the frame, so the softly shadowed evergreen hills on the left offer deep rich pine tones. Preserve the copper rim light and natural 35mm film quality. No text, logos, signs or additional people.
```

</details>

## Carousel photographs

The three additional fictional scenes were made with the built-in image generator and encoded as 1774 × 887 WebP images. The photographs share a wide composition with a quiet left side for copy. The phone layouts use individual crops.

<details>
<summary>Minh · original prompt</summary>

[public/images/story-minh.webp](../../public/images/story-minh.webp)

```text
Use case: photorealistic-natural
Asset type: one original cinematic outdoor editorial photograph in a wide 2:1 landscape format, full bleed. No type.
Minh, a fit 44-year-old Vietnamese American man, setting out on a long road bicycle ride at daybreak along a deserted winding New England coastal road. Candid mid-ride side profile, traveling to the left. He looks up the road, a hint of relaxed contentment as he breathes, focused eyes and natural skin texture. Short black hair with a scattering of grey visible beneath a properly fitted vented ivory cycling helmet, narrow chin strap securely buckled. Muted oxide-orange short-sleeved cycling jersey, no lettering, no sunglasses. A natural forward-leaning riding position, hands resting on the brake hoods of a road bike. Show his head, torso, arms and just a glimpse of the bicycle.
Art direction: Medium environmental portrait of the cyclist, photographed from the side by a camera traveling alongside. Subject in the right half of the photograph. Center of his head at 73% across the image and 29% down the frame. Leave a full band of scenery over the top of the helmet so it will remain comfortably in the frame. The upper edge of his helmet is 15% below the top of the photograph. The left half should be tranquil, mostly a shadowy evergreen hillside and dark empty curving road providing natural deep pine negative space. In the middle distance, a silvery glimpse of the Atlantic coastline below the road through the soft morning mist. A narrow band of luminous pale apricot sky. The sun, just outside frame to the right, catches the edges of the helmet and jersey in warm copper light. The lower edge remains in rich textured shadow. The subject is sharply resolved, with very subtle natural motion softness in the passing scenery. A real moment from a quiet solo ride. Human, elegant, fine-grained 35mm film quality with restrained color and soft highlight rolloff.
No visible typography, logos, lettering, numbers, brands, road signs, watermarks, borders, graphics, vehicles or other people.
```

</details>

<details>
<summary>Renée · original prompt</summary>

[public/images/story-renee.webp](../../public/images/story-renee.webp)

```text
One original photorealistic editorial lifestyle photograph, 2:1 wide landscape, edge to edge. An intimate candid moment at home on a warm wooden New England porch at dusk. A joyful 59-year-old Black mother with silver-streaked natural curls, small gold earrings and a flowing soft ochre dress shares an unposed laugh with her grown Black son as they practice the mother-son dance for his wedding. He wears a pale linen shirt with rolled sleeves and is seen partly from behind at the far right edge. Their hands meet naturally in a relaxed dance hold, their faces separate. She is in sharp focus, three-quarter profile toward him, with authentic smile lines and luminous skin in warm golden window light. 35mm cinematic film, natural grain, gentle cool green shadows, hints of a leafy garden beyond the porch. The mother’s eyes sit at 71% across and 30% down the frame. Both dancers are together in the right third, waist-up, with room above their heads. Leave the entire left 53% as quiet, softly out-of-focus darker foliage and porch in shadow, and keep the lower edge subdued. No bright spots on the left. One continuous scene, no graphics, no lettering, no logos, no watermark.
```

</details>

<details>
<summary>Daniel · original prompt</summary>

[public/images/story-daniel.webp](../../public/images/story-daniel.webp)

```text
Create a single cinematic 2:1 wide, edge-to-edge horizontal 35mm color film photograph for an editorial website slideshow. Late summer vegetable garden at golden hour. On the right third a rugged, handsome 69-year-old Latino grandfather, Daniel, short silver hair and a neatly trimmed silver beard, carries a shallow weathered wooden crate of fresh red tomatoes. Capture a warm spontaneous smile as he glances down and to the left toward his harvest, face seen in three-quarter profile. Subtly weathered cheeks, crow’s feet, realistic skin, faded muted light-blue chambray work shirt, sleeves rolled to the elbows. Two relaxed believable working hands supporting either end of the crate. Genuine quiet moment caught in motion.
Frame from hips up or slightly wider, leave natural headroom. Keep all the storytelling in the right third. Place the center of his head at 73% from the left and 29% down from the top, tomatoes at 70% across and 59% down. Both his head and the harvest must be identifiable in a narrow vertical crop centered around 76% of the width. The whole left half is uninterrupted, softly out-of-focus, naturally shaded deep green garden foliage, quiet and dark enough for overlaying white copy later. Let the lower edge fall into dark foreground foliage too. Sunlight filters in from the upper right, hot golden rim light on silver hair, dappled warmth on backlit leaves, soft directional fill on his face. Visceral natural textures, subtle fine grain, luminous realistic colors, candid documentary photography. No other people. No lettering, no text, no branding, no graphics, no digital gradient or vignette.
```

</details>
