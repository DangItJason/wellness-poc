import { expect, test, type Page } from "@playwright/test";

async function fitsViewport(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}

for (const width of [390, 1366]) {
  test(`V3 clinicians and testing locations retain separate filters at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/v3/");
    const main = page.getByRole("main");
    await main
      .getByRole("link", { name: /Find care/i })
      .first()
      .click();
    const primary = main.getByRole("button", {
      name: "Primary care",
      exact: true,
    });
    await primary.focus();
    await page.keyboard.press("Enter");
    await expect(primary).toHaveAttribute("aria-pressed", "true");
    await expect(main.locator(".p-provider-card")).toHaveCount(2);
    await main.getByText("More filters", { exact: true }).click();
    await main
      .getByLabel("Location", { exact: true })
      .selectOption("Burlington");
    await expect(main.locator(".p-provider-card")).toHaveCount(1);
    await fitsViewport(page);

    const practice = main.getByRole("link", {
      name: "Lake House Primary Care",
    });
    await practice.click();
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(
      "Lake House Primary Care",
    );
    await page.reload();
    await main
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Find care", exact: true })
      .click();
    await expect(primary).toHaveAttribute("aria-pressed", "true");
    await expect(main.locator(".p-provider-card")).toHaveCount(1);

    await practice.click();
    await main
      .getByRole("link", { name: "Testing locations", exact: true })
      .click();
    const vo2 = main.getByRole("button", { name: "VO₂ max", exact: true });
    await vo2.click();
    await expect(page).toHaveURL(
      /\/v3\/resources\/testing\?.*assessment=vo2-max/,
    );
    await expect(main.locator(".p-testing-card")).toHaveCount(1);
    await expect(
      main.getByRole("heading", { name: "Lakeview Performance Lab" }),
    ).toBeVisible();
    await fitsViewport(page);
    await page.reload();
    await expect(vo2).toHaveAttribute("aria-pressed", "true");
    await main.getByRole("link", { name: "Clinicians", exact: true }).click();
    await expect(primary).toHaveAttribute("aria-pressed", "true");
    await expect(main.locator(".p-provider-card")).toHaveCount(1);
    await main
      .getByRole("navigation", { name: "Directory", exact: true })
      .getByRole("link", { name: "Testing locations" })
      .click();
    await expect(vo2).toHaveAttribute("aria-pressed", "true");
    await main
      .getByRole("link", { name: "View a sample VO₂ max report" })
      .click();
    await expect(page).toHaveURL(/\/v3\/my-health\/vo2-max/);
    await page.goBack();
    await expect(vo2).toHaveAttribute("aria-pressed", "true");
    await expect(main.locator('a[href*="/v2/"]')).toHaveCount(0);
  });
}

test("V3 guides lead to the matching test and Back restores the guide", async ({
  page,
}) => {
  for (const [guide, assessment, location] of [
    ["vo2-peak", "vo2-max", "Lakeview Performance Lab"],
    ["ldl-cholesterol", "blood-tests", "Birch Community Collection Room"],
    ["numeri-narrant", "dexa", "Green Mountain Imaging Studio"],
  ]) {
    await page.goto("/v3/learn/" + guide);
    const main = page.getByRole("main");
    await main
      .locator('a[href*="/resources/testing?assessment=' + assessment + '"]')
      .first()
      .click();
    await expect(main.locator(".p-testing-card")).toHaveCount(1);
    await expect(main.getByRole("heading", { name: location })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(new RegExp("/v3/learn/" + guide));
  }
});
