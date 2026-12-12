import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { kits, sampleReport } from "../src/v2/model";
const setStyle = async (page: any, name: string) => {
  await page.getByRole("button", { name: "Style", exact: true }).click();
  await page.locator(".p-style-option").filter({ hasText: name }).click();
  await page.getByRole("button", { name: "Close Find your feeling" }).click();
};
test("versions preserve established URLs and equivalent pages, with fallbacks for new features", async ({
  page,
}) => {
  await page.goto("/my-health/blood-tests?metric=ldl&date=2026-06-03");
  await page
    .getByRole("navigation", { name: "Website version" })
    .getByRole("link", { name: "V2", exact: true })
    .click();
  await expect(page).toHaveURL(
    /\/v2\/my-health\/blood-tests\?metric=ldl&date=2026-06-03/,
  );
  await expect(page.locator(".p-measure-panel>.p-result-number")).toHaveText(
    "126mg/dL",
  );
  await page.reload();
  await expect(page.getByLabel("Report date", { exact: true })).toHaveValue(
    "2026-06-03",
  );
  await page
    .getByRole("navigation", { name: "Website version" })
    .getByRole("link", { name: "V1", exact: true })
    .click();
  await expect(page).not.toHaveURL(/\/v2\//);
  await page.goBack();
  await expect(page.locator(".panacea-v2")).toBeVisible();
  await page.goto("/v2/my-health/import");
  await expect(
    page
      .getByRole("navigation", { name: "Website version" })
      .getByRole("link", { name: "V1", exact: true }),
  ).toHaveAttribute("href", "/");
});
test("styles keep import edits, missing-unit validation and explicit URL precedence", async ({
  page,
}) => {
  await page.goto("/v2/my-health/import?kit=coast");
  await page
    .getByRole("button", { name: "Review sample report", exact: true })
    .click();
  await page.getByLabel("Result 1", { exact: true }).fill("121.25");
  await page.getByLabel("Unit 1", { exact: true }).fill("");
  await expect(
    page.getByRole("button", { name: "Confirm import", exact: true }),
  ).toBeDisabled();
  await setStyle(page, "Stillwater");
  await expect(page.getByLabel("Result 1", { exact: true })).toHaveValue(
    "121.25",
  );
  await expect(page.getByLabel("Unit 1", { exact: true })).toHaveValue("");
  await page.reload();
  await expect(page.getByLabel("Result 1", { exact: true })).toHaveValue(
    "121.25",
  );
  await page.getByLabel("Unit 1", { exact: true }).fill("mg/dL");
  await page
    .getByRole("button", { name: "Confirm import", exact: true })
    .click();
  await expect(page.locator(".p-measure-panel>.p-result-number")).toHaveText(
    "121.25mg/dL",
  );
  await expect(
    page.getByText("Source: Panacea fictional demonstration report"),
  ).toBeVisible();
  await page.goto("/v2/my-health/blood-tests?date=2026-12-10&kit=garden");
  await expect(page.locator(".panacea-v2")).toHaveAttribute(
    "data-kit",
    "garden",
  );
  await expect(page.locator(".p-measure-panel>.p-result-number")).toHaveText(
    "121.25mg/dL",
  );
});
for (const type of ["blood-tests", "dexa", "vo2-max"] as const)
  test(`real JSON import for ${type} preserves values and supports removal`, async ({
    page,
  }) => {
    await page.goto("/v2/my-health/import");
    const report = sampleReport(type);
    report.rows[0].value =
      type === "blood-tests" ? "123.45" : type === "dexa" ? "33.7" : "32.4";
    report.source = "Distinct synthetic file";
    await page.getByLabel("Choose JSON report").setInputFiles({
      name: "own-synthetic-report.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(report)),
    });
    await expect(page.getByLabel("Result 1", { exact: true })).toHaveValue(
      report.rows[0].value,
    );
    await page
      .getByRole("button", { name: "Confirm import", exact: true })
      .click();
    await expect(page).toHaveURL(new RegExp(type));
    await expect(
      page.locator(".p-measure-panel>.p-result-number"),
    ).toContainText(report.rows[0].value);
    await page.goto("/v2/my-health/import");
    await page
      .getByRole("button", { name: "Remove report", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Remove report", exact: true }),
    ).toHaveCount(0);
  });
test("invalid file never becomes an unrelated demo report", async ({
  page,
}) => {
  await page.goto("/v2/my-health/import");
  await page
    .getByRole("button", { name: "Review sample report", exact: true })
    .click();
  await page.getByLabel("Choose JSON report").setInputFiles({
    name: "not-supported.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("fictional test pdf"),
  });
  await expect(page.getByRole("alert")).toContainText(
    "PDF and image extraction are not implemented",
  );
  await expect(page.locator(".p-import-review")).toHaveCount(0);
  await page.getByLabel("Choose JSON report").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{broken"),
  });
  await expect(page.getByRole("alert")).toContainText("not valid JSON");
});
test("knowledge search recognizes synonyms and retains a useful return path", async ({
  page,
}) => {
  await page.goto("/v2/learn?kit=mineral");
  await page
    .getByRole("searchbox", { name: "Search knowledge library" })
    .fill("DEXA");
  await expect(page.locator(".p-article-card")).toHaveCount(1);
  await page
    .getByRole("link", {
      name: "What a DXA scan report actually measures",
      exact: true,
    })
    .click();
  await page
    .getByRole("link", { name: "View sample DXA results", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Physical markers (Body Composition)");
  await page.goBack();
  await page.goBack();
  await expect(
    page.getByRole("searchbox", { name: "Search knowledge library" }),
  ).toHaveValue("DEXA");
  await page
    .getByRole("searchbox", { name: "Search knowledge library" })
    .fill("LDL cholesterol");
  await expect(page.locator(".p-mini-guide")).toHaveCount(1);
});
test("profile changes supported context and never alters measured values", async ({
  page,
}) => {
  await page.goto("/v2/my-health/profile");
  await page.getByLabel("Name", { exact: true }).fill("Jo Ann Example");
  await page
    .getByLabel("Menopausal context", { exact: false })
    .selectOption("Postmenopausal");
  await page.goto("/v2/my-health/dexa?metric=tscore");
  await expect(page.locator(".p-measure-panel>.p-result-number")).toHaveText(
    "-0.9SD",
  );
  await expect(page.getByText(/ISCD generally prefers T-scores/)).toBeVisible();
  await setStyle(page, "Daylight");
  await expect(page.locator(".p-measure-panel>.p-result-number")).toHaveText(
    "-0.9SD",
  );
  await page
    .getByRole("button", { name: "What does this mean?", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "What does this mean?", exact: true }),
  ).toBeFocused();
});
test("care filters, shortlist and precise insurance states survive a style change", async ({
  page,
}) => {
  await page.goto("/v2/find-care");
  await page
    .getByLabel("Type of care", { exact: true })
    .selectOption("Physical therapy");
  await expect(page.locator(".p-provider-card")).toHaveCount(2);
  await page
    .getByRole("button", { name: "Save Green Mountain Movement", exact: true })
    .click();
  await setStyle(page, "Garden");
  await expect(page.getByLabel("Type of care", { exact: true })).toHaveValue(
    "Physical therapy",
  );
  await page
    .getByRole("link", { name: "Green Mountain Movement", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Insurance: unknown", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/confirm current appointment availability/),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Saved to shortlist", exact: true }),
  ).toBeVisible();
});
test("food and ingredient discovery have useful details and honest unknown states", async ({
  page,
}) => {
  await page.goto("/v2/resources/supplements");
  await page.getByLabel("Search ingredients").fill("Vitamin D");
  await expect(page.locator(".p-ingredient-card")).toHaveCount(1);
  await page.locator(".p-ingredient-card").click();
  await expect(
    page.getByRole("heading", { name: "Known cautions", exact: true }),
  ).toBeVisible();
  await page.goto("/v2/resources/food");
  await page
    .getByLabel("Pickup or delivery", { exact: true })
    .selectOption("Delivery");
  await expect(page.locator(".p-food-card")).toHaveCount(2);
  await page.locator(".p-food-card").first().click();
  await expect(
    page.getByRole("heading", { name: "Allergen information", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator(".p-vendor-bottom")
      .getByText(/cross-contact/)
      .first(),
  ).toBeVisible();
});
const screens = [
  "/v2",
  "/v2/stack",
  "/v2/learn",
  "/v2/learn/numeri-narrant",
  "/v2/my-health",
  "/v2/my-health/blood-tests",
  "/v2/my-health/dexa",
  "/v2/my-health/vo2-max",
  "/v2/my-health/profile",
  "/v2/my-health/import",
  "/v2/find-care",
  "/v2/find-care/mira-chen",
  "/v2/resources",
  "/v2/resources/supplements",
  "/v2/resources/testing",
  "/v2/resources/movement",
  "/v2/resources/movement/the-slow-room",
  "/v2/resources/food",
  "/v2/resources/food/intervale-market",
  "/v2/resources/food/everyday-kitchen",
  "/v2/resources/food/orchard-pantry",
  "/v2/compare",
];
for (const kit of kits)
  test(`${kit.name}: responsive media, keyboard, and WCAG A/AA templates`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of screens) {
        await page.goto(`${route}?kit=${kit.id}`);
        await expect(page.locator(".panacea-v2")).toHaveAttribute(
          "data-kit",
          kit.id,
        );
        await expect(page.locator("h1")).toHaveCount(1);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${kit.id} ${width} ${route} overflow`,
        ).toBeTruthy();
        expect(
          await page
            .locator("img")
            .evaluateAll((imgs) =>
              imgs
                .filter(
                  (i: any) =>
                    i.getAttribute("loading") !== "lazy" &&
                    (!i.complete || !i.naturalWidth),
                )
                .map((i) => (i as HTMLImageElement).src),
            ),
          `${route} broken eager media`,
        ).toEqual([]);
      }
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const route of [
      "/v2",
      "/v2/my-health/blood-tests",
      "/v2/find-care",
      "/v2/resources/testing",
      "/v2/my-health/import",
    ]) {
      await page.goto(`${route}?kit=${kit.id}`);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations, `${kit.id} ${route}`).toEqual([]);
    }
    await page.goto(`/v2?kit=${kit.id}`);
    await page.screenshot({
      path: testInfo.outputPath(`${kit.id}-home.png`),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Style", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Style", exact: true }),
    ).toBeFocused();
    expect(errors).toEqual([]);
  });

test("vendor menu has complete dish details and preserves filters across appearances", async ({
  page,
}) => {
  await page.goto("/v2/resources/food/everyday-kitchen?kit=coast");
  await expect(
    page.getByRole("heading", { name: "On the menu.", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".p-dish-card")).toHaveCount(3);
  await page.locator(".p-dish-details summary").first().click();
  await expect(page.locator(".p-dish-details").first()).toContainText(
    "Pine nuts",
  );
  await expect(page.locator(".p-macro-grid").first()).toContainText("Protein");
  await setStyle(page, "Garden");
  await expect(page.locator(".p-dish-details").first()).toHaveAttribute(
    "open",
    "",
  );
  await page.getByRole("button", { name: "Plant-based", exact: true }).click();
  await expect(page.locator(".p-dish-card")).toHaveCount(1);
  await setStyle(page, "Stillwater");
  await expect(page.locator(".p-dish-card")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Plant-based", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("main")).not.toContainText(
    /fictional|synthetic fixture/i,
  );
});

test("desktop and mobile navigation show three primary links, a resources submenu, and membership", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/v2?kit=garden");
    const mobile = width === 390;
    if (mobile)
      await page.getByRole("button", { name: "Navigation menu" }).click();
    const nav = page.getByRole("navigation", {
      name: mobile ? "Mobile navigation" : "Main navigation",
      exact: true,
    });
    const submenu = nav.getByLabel("Healthy Living Resources submenu");
    await expect(nav.getByRole("link")).toHaveText([
      "Your Pillars of Health",
      "Your Biomarkers",
      "Healthy Living Resources",
    ]);
    await submenu.focus();
    await submenu.press("Enter");
    const library = nav.getByRole("link", { name: "Health Library", exact: true });
    const directory = nav.getByRole("link", { name: "Care Directory", exact: true });
    await expect(library).toHaveAttribute("href", "/v2/learn?kit=garden");
    await expect(directory).toHaveAttribute("href", "/v2/find-care?kit=garden");
    await directory.focus();
    await directory.press("Escape");
    await expect(submenu).toBeFocused();
    await expect(directory).toBeHidden();
    await submenu.click();
    await library.click();
    await expect(page).toHaveURL(/\/v2\/learn\?kit=garden/);
    await page.locator(".p-header").getByRole("link", {
      name: mobile ? "Join" : "Become a Member",
      exact: true,
    }).click();
    await expect(page).toHaveURL(/\/primary-care$/);
    await expect(page.getByRole("heading", { name: "DPC and membership questions" })).toBeVisible();
  }
});

test("biomarker categories open their existing reports under the new labels", async ({ page }) => {
  await page.goto("/v2");
  await page.getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Your Biomarkers", exact: true })
    .click();
  await expect(page.locator("h1")).toHaveText("Your Biomarkers");
  const categories = [
    ["Biochemical markers", "blood-tests"],
    ["Physical markers (Body Composition)", "dexa"],
    ["Functional markers (VO2Max)", "vo2-max"],
  ];
  for (const [name, route] of categories) {
    await page.locator(".p-health-card").filter({
      has: page.getByRole("heading", { name, exact: true }),
    }).click();
    await expect(page).toHaveURL(new RegExp("/v2/my-health/" + route + "([?]|$)"));
    await expect(page.locator("h1")).toHaveText(name);
    await page.getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Your Biomarkers", exact: true }).click();
  }
});

test("movement resources have useful detail pages", async ({ page }) => {
  await page.goto("/v2/resources/movement");
  await page
    .getByRole("button", { name: "Rest & mobility", exact: true })
    .click();
  await expect(page.locator(".p-food-card")).toHaveCount(1);
  await page.locator(".p-food-card").click();
  await expect(
    page.getByRole("heading", { name: "The Slow Room", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("June Park", { exact: true })).toBeVisible();
});

test("personal stack preserves curation, routine notes and presentation across styles", async ({
  page,
}) => {
  await page.goto("/v2/stack?kit=coast");
  await expect(
    page.getByRole("heading", { name: "Your Pillars of Health", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "My List", exact: true }).click();
  const item = page.locator(".p-stack-item").filter({
    has: page.getByRole("heading", { name: "Mira Chen, MD", exact: true }),
  });
  await item.getByText("Edit your routine note", { exact: true }).click();
  await item
    .getByRole("textbox")
    .fill("Bring the December report and ask about follow-up.");
  await setStyle(page, "Garden");
  await expect(item.getByRole("textbox")).toHaveValue(
    "Bring the December report and ask about follow-up.",
  );
  await page.reload();
  await expect(
    page.getByRole("button", { name: "My List", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(item).toContainText("Bring the December report");
  await page
    .getByRole("button", { name: "Curate your pillars", exact: true })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Choose what goes in your pillars",
    exact: true,
  });
  await dialog.getByRole("checkbox", { name: /Trailside Movement/ }).check();
  await dialog
    .getByRole("button", { name: "Return to your pillars", exact: true })
    .click();
  await page.getByRole("button", { name: "Near Home", exact: true }).click();
  await page
    .getByRole("button", { name: /Trailside Movement, 14 min/ })
    .click();
  await expect(page.locator(".p-neighborhood-inspector")).toContainText(
    "Trailside Movement",
  );
  await expect(page.locator(".p-neighborhood-inspector")).toContainText(
    "About 14 min",
  );
  const audit = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(audit.violations).toEqual([]);
});

test("Jo Ann gets clearly invented peer context that follows the selected measurement", async ({
  page,
}) => {
  await page.goto("/v2/my-health/blood-tests?metric=ldl&kit=coast");
  await expect(
    page.getByRole("heading", { name: "What this means for you, Jo Ann." }),
  ).toBeVisible();
  await expect(page.locator(".p-peer-position")).toHaveText(
    "7 mg/dL below the invented peer median.",
  );
  await expect(page.locator(".p-illustrative-note")).toContainText(
    "made up for this preview",
  );
  await expect(page.locator(".p-personal-story")).toContainText(
    "14 mg/dL lower",
  );
  await page.getByRole("button", { name: /HbA1c/ }).click();
  await expect(page.locator(".p-peer-position")).toHaveText(
    "0.1 % below the invented peer median.",
  );
  await setStyle(page, "Garden");
  await expect(page.locator(".p-peer-position")).toContainText("0.1 % below");
  await page.goto("/v2/my-health/vo2-max");
  await expect(page.locator(".p-peer-position")).toHaveText(
    "3.1 mL/kg/min above the invented peer median.",
  );
  await expect(page.locator(".p-personal-story")).toContainText("hiking");
  await page.goto("/v2/my-health/import");
  await page
    .getByRole("button", { name: "Review sample report", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm import", exact: true })
    .click();
  await expect(page.locator(".p-peer-position")).toHaveCount(0);
  await expect(
    page.getByText(
      "Invented peer figures are not applied to imported reports.",
    ),
  ).toBeVisible();
});

test("measurement and article links lead to matching local testing and back to care", async ({
  page,
}) => {
  for (const [kind, name] of [
    ["vo2-max", "Lakeview Performance Lab"],
    ["dexa", "Green Mountain Imaging Studio"],
    ["blood-tests", "Birch Community Collection Room"],
  ]) {
    await page.goto("/v2/my-health/" + kind + "?kit=coast");
    await page.locator(".p-assessment-link").getByRole("link").click();
    await expect(
      page.getByLabel("Assessment type", { exact: true }),
    ).toHaveValue(kind);
    await expect(page.locator(".p-testing-card")).toHaveCount(1);
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await page.getByLabel("Assessment type", { exact: true }).selectOption("all");
  await expect(page.locator(".p-testing-card")).toHaveCount(3);
  await page
    .getByLabel("Assessment type", { exact: true })
    .selectOption("vo2-max");
  await page
    .getByRole("button", { name: "Add to your pillars", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "In your pillars", exact: true }),
  ).toBeVisible();
  await setStyle(page, "Daylight");
  await expect(page.getByLabel("Assessment type", { exact: true })).toHaveValue(
    "vo2-max",
  );
  await page
    .getByRole("link", { name: "Discuss timing with a care provider" })
    .click();
  await expect(page.getByLabel("Type of care", { exact: true })).toHaveValue(
    "Primary care",
  );
  for (const [slug, kind] of [
    ["vo2-peak", "vo2-max"],
    ["numeri-narrant", "dexa"],
    ["ldl-cholesterol", "blood-tests"],
  ]) {
    await page.goto("/v2/learn/" + slug);
    await page.locator(".p-assessment-link").getByRole("link").click();
    await expect(
      page.getByLabel("Assessment type", { exact: true }),
    ).toHaveValue(kind);
  }
});
