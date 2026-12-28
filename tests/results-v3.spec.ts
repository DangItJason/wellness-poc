import { test, expect, type Page } from "@playwright/test";
import { sampleReport } from "../src/v2/model";

const main = (page: Page) => page.getByRole("main");

test("V3 Results offers a choice, keeps the selected sample date and returns from a guide", async ({
  page,
}) => {
  await page.goto("/v3/");
  await expect(
    page
      .getByRole("navigation", { name: "Website version" })
      .getByRole("link", { name: "V3" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: "Style" })).toHaveCount(0);
  await page.getByRole("banner").getByRole("link", { name: "Results" }).click();
  await expect(
    main(page).getByRole("heading", { name: /Jo Ann’s sample/ }),
  ).toBeVisible();
  await expect(
    main(page).getByRole("link", { name: "Import a sample report" }),
  ).toBeVisible();
  await main(page)
    .getByRole("link", { name: /Blood work LDL/ })
    .click();
  await expect(main(page)).toContainText("Fictional sample · Jo Ann");
  const current = page.locator(".p-measure-panel > .p-result-number");
  await expect(current).toHaveText("118mg/dL");
  await expect(page.locator(".v3-prior")).toContainText(
    "126 mg/dL on Jun 3, 2026",
  );
  const read = page.getByRole("link", { name: "Read the LDL guide" });
  await read.click();
  await expect(page.locator("h1")).toContainText("LDL cholesterol");
  await page.goBack();
  await page
    .getByLabel("Report date", { exact: true })
    .selectOption("2026-06-03");
  await page.getByRole("button", { name: /^HDL cholesterol/ }).click();
  const report = page.url();
  await read.click();
  await page.reload();
  await page.getByRole("link", { name: "Back to HDL cholesterol" }).click();
  await expect(page).toHaveURL(report);
  await expect(current).toHaveText("63mg/dL");
  await expect(
    page.locator("a[href*='/v2/']:not(.version-switch a)"),
  ).toHaveCount(0);
});

test("sample JSON stays separate even when a built-in report has the same date", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/v3/my-health/import");
  const sample = sampleReport("blood-tests");
  sample.rows[0].value = "121.25";
  sample.date = "2026-12-03";
  await page.getByLabel("Choose JSON report").setInputFiles({
    name: "fictional.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(sample)),
  });
  await expect(page.getByLabel("Result 1", { exact: true })).toHaveValue(
    "121.25",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Confirm import" }).click();
  await expect(page).toHaveURL(
    /\/v3\/my-health\/blood-tests\?date=2026-12-03&imported=1/,
  );
  await page.reload();
  const current = page.locator(".p-measure-panel > .p-result-number");
  await expect(current).toHaveText("121.25mg/dL");
  await expect(main(page)).not.toContainText("Jo Ann");
  await expect(page.locator(".v3-prior")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Preview sharing" }),
  ).toHaveCount(0);
  await main(page).getByRole("link", { name: "Results", exact: true }).click();
  await main(page)
    .getByRole("link", { name: /Blood work LDL/ })
    .click();
  await expect(current).toHaveText("118mg/dL");
  await page.getByRole("button", { name: "Preview sharing" }).click();
  const preview = page.getByRole("dialog", { name: "Preview sharing" });
  await expect(preview).toContainText("118 mg/dL");
  await expect(preview).not.toContainText("121.25");
  await preview.getByRole("button", { name: "Close preview" }).click();
  await expect(preview).toBeHidden();
  await main(page)
    .getByRole("combobox", { name: "Measurement", exact: true })
    .selectOption("hba1c");
  await expect(current).toHaveText("5.4%");
  await page.getByRole("link", { name: "Read the blood sugar guide" }).click();
  await expect(page).toHaveURL(/\/v3\/learn\/a1c-and-glucose/);
});

test("mobile navigation, library search, guide saves and filtered returns", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/v3/");
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await menu.press("Enter");
  const nav = page.getByRole("navigation", { name: "More navigation" });
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "What we test" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole("link", { name: "Health Library" }).click();
  const search = main(page).getByRole("searchbox");
  await search.fill("VO2 max");
  await main(page)
    .getByRole("link", { name: /What a measured VO₂peak/ })
    .click();
  await page.getByRole("button", { name: "Save guide" }).click();
  await page.getByRole("link", { name: "Back to library results" }).click();
  await expect(search).toHaveValue("VO2 max");
  await menu.click();
  await nav.getByRole("link", { name: "Saved items" }).click();
  await main(page)
    .getByRole("link", { name: /Health Library/ })
    .click();
  await expect(
    main(page).getByRole("link", { name: /What a measured VO₂peak/ }),
  ).toBeVisible();
});

for (const width of [320, 390, 768, 1280, 1440]) {
  test(
    "V3 layouts, controls and links at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({
        width,
        height: width === 320 ? 568 : width === 1280 ? 720 : 844,
      });
      for (const path of [
        "",
        "membership",
        "my-health",
        "my-health/blood-tests",
        "my-health/vo2-max",
        "my-health/dexa",
        "my-health/import",
        "learn",
        "learn/vo2-peak",
        "resources/testing",
        "find-care",
        "find-care/lake-primary",
        "saved",
        "stack",
      ]) {
        await page.goto("/v3/" + path);
        await expect(page.locator("h1")).toHaveCount(1);
        if (!path) {
          await page.evaluate(() => document.fonts.ready);
          await expect(
            main(page).getByRole("link", { name: "Become a member" }),
          ).toBeInViewport({ ratio: 1 });
        }
        if (path === "my-health/import")
          await main(page)
            .getByRole("button", { name: "Review sample report" })
            .click();
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path,
        ).toBeTruthy();
        await expect(
          page.locator("a[href*='/v2/']:not(.version-switch a)"),
        ).toHaveCount(0);
      }
    },
  );
}
