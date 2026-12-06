# Biomarker guide content and interaction

Added December 6, 2026. Each of the eight blood biomarkers has an accessible info button beside its result selector and a “Learn about this marker” button in the selected-result view. Both open the same modal guide without changing the selected marker, report date, search, or history. Click/tap and keyboard activation work; Escape, close button, and backdrop dismiss the guide. Focus returns to the trigger and page scrolling is restored.

`src/data/biomarker-guides.json` is the source of truth for plain-language summaries, three short explanatory sections, two follow-up questions, source links, and checked dates. `src/components/BiomarkerGuide.tsx` presents that content. Primary sources were opened and relevant passages checked on December 6, 2026. The evidence inventory is `health-sources.json`. Content is AI-drafted, not clinically reviewed; that status is visible in each guide.

The guides explain the marker generally, without interpreting Jane’s fictional results or assigning universal targets. Keep LDL distinct from total cholesterol, hemoglobin distinct from HbA1c, and hs-CRP distinct from a standard CRP test. Avoid turning a result into a score of discipline, fitness, or overall health. A1C and fasting glucose are complementary views over different time periods. Definitions, contextual limits, and questions should remain useful to adults broadly.

## Verification

Production build and both existing fixture checks passed. All 28 browser checks passed, including two new guide journeys: every marker opens its matching guide; dates, search, and selection persist; Escape, close button, and backdrop dismiss; keyboard focus stays in the dialog and returns to its trigger; background scroll is locked/restored; source links and editorial status are present; guide layout has no horizontal overflow at 320/390/768/1440px; automated WCAG A/AA checks on the open dialog report no violations. A keyboard containment issue discovered during testing was corrected. After formatting and connecting the visible checked date to the content record, the build and both guide journeys passed again.

Manually inspected the blood report controls and HbA1c guide at desktop and phone sizes. Relevant tested source files were compared byte-for-byte with the repository before committing. Source checking and automated accessibility checks are not clinical review or a complete accessibility audit.
