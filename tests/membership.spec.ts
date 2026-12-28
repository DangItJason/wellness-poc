import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const [version, width] of [
  ["", 390],
  ["/v2", 1440],
  ["/v2", 390],
  ["/v2", 320],
] as const) {
  test(`Annual membership at ${width}px on ${version || "V1"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(version + "/membership");
    const main = page.getByRole("main");
    const stack = main.getByRole("region", { name: "Membership benefits" });
    const services = stack.getByRole("region");
    await expect(services).toHaveCount(4);
    const names = ["Blood work", "VO₂ max", "DEXA", "Care directory"];
    let bottom = 0;
    for (const [i, name] of names.entries()) {
      const service = services.nth(i);
      await expect(service).toHaveAccessibleName(name);
      await expect(service.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(service.getByRole(i < 3 ? "button" : "link")).toBeVisible();
      const rect = await service.boundingBox();
      expect(rect!.y).toBeGreaterThanOrEqual(bottom - 1);
      bottom = rect!.y + rect!.height;
    }
    if (version && width >= 390) expect(bottom).toBeLessThanOrEqual(800);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator("body")).not.toContainText(
      /preview|prototype|proposed|six months|6 months/i,
    );
    await expect(main.getByText("$400")).toBeVisible();
    const panels = main.getByRole("button", {
      name: "Find Your Marker for Blood work",
    });
    await panels.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText(/Panacea’s extended panel/).click();
    await expect(dialog.getByText(/Apolipoprotein B/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panels).toBeFocused();
    await main
      .getByRole("button", { name: "Find Your Marker for DEXA" })
      .click();
    await expect(
      dialog.getByRole("table", { name: "Sample results" }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(
      main.getByRole("img", { name: "Quest Diagnostics" }),
    ).toBeVisible();
    await expect(main.locator("form, select")).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .include(".mem-page")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
  });
}

test("Membership stories rotate in order without moving the offer", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/v2/membership?kit=coast");
  const title = page.getByRole("heading", { level: 1 });
  const price = page.getByText("$400", { exact: true });
  const position = await price.boundingBox();
  await expect(title).toHaveAccessibleName("We plan on swimming at 80.");
  for (const [name, photo] of [
    ["skiing at 75.", "membership-ski.webp"],
    ["dancing at 90.", "membership-dance.webp"],
    ["chasing our grandkids. And winning.", "membership-chase.webp"],
    ["swimming at 80.", "membership.webp"],
  ]) {
    await page.clock.fastForward(8000);
    await expect(title).toHaveAccessibleName("We plan on " + name);
    await expect(page.locator('img[data-active="true"]')).toHaveAttribute(
      "src",
      "/images/" + photo,
    );
    expect(await price.boundingBox()).toEqual(position);
  }
  await page.getByRole("button", { name: "Pause slideshow" }).click();
  await page.clock.fastForward(9000);
  await expect(title).toHaveAccessibleName("We plan on swimming at 80.");
  await page.getByRole("button", { name: "Play slideshow" }).click();
  await page.clock.fastForward(8000);
  await expect(title).toHaveAccessibleName("We plan on skiing at 75.");
});

test("Reduced motion starts paused and allows manual changes", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/v2/membership");
  await expect(
    page.getByRole("button", { name: "Play slideshow" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show dancing" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "We plan on dancing at 90.",
  );
  await expect(page.locator('img[data-active="true"]')).toHaveCSS(
    "transition-duration",
    "0s",
  );
});

test("Search blood panels and enter a base-only plan", async ({ page }) => {
  await page.goto("/v2/membership?kit=coast");
  await page
    .getByRole("button", { name: /Find Your Marker for Blood/ })
    .click();
  const dialog = page.getByRole("dialog");
  const search = dialog.getByRole("searchbox");
  await search.fill("ApoB");
  await expect(dialog.getByText(/Apolipoprotein B/)).toBeVisible();
  await search.fill("HbA1c");
  await expect(dialog.getByText(/Blood sugar · Hemoglobin A1c/)).toBeVisible();
  await dialog.getByRole("button", { name: /Test your Biochemical/ }).click();
  await expect(dialog.getByRole("checkbox", { checked: true })).toHaveCount(0);
  await expect(dialog.locator(".mem-total")).toContainText("$400");
});

for (const [testName, type, path] of [
  ["DEXA", "Physical", "dexa"],
  ["VO₂ max", "Functional", "vo2-max"],
]) {
  test(testName + " carries through to test checkout", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/v2/membership?kit=coast");
    const dialog = page.getByRole("dialog");
    await page
      .getByRole("button", { name: "Find Your Marker for " + testName })
      .click();
    await expect(
      dialog.getByRole("link", { name: /full sample report/ }),
    ).toHaveAttribute("href", "/v2/my-health/" + path + "?kit=coast");
    await dialog
      .getByRole("button", { name: "Test your " + type + " Markers" })
      .click();
    await expect(
      dialog.getByRole("checkbox", { name: new RegExp(testName) }),
    ).toBeChecked();
    const total = dialog.locator(".mem-total");
    await expect(total).toContainText("$650");
    await dialog.getByRole("checkbox", { checked: false }).check();
    await expect(total).toContainText("$900");
    await dialog.getByRole("button", { name: "Continue to payment" }).click();
    await expect(dialog.getByLabel("Full name")).toBeFocused();
    for (const [field, value] of Object.entries({
      "Full name": "Test Member",
      "Email address": "demo@example.com",
      "Street address": "123 Sample Lane",
      City: "Boston",
      State: "MA",
      "ZIP code": "02110",
    })) {
      await dialog.getByLabel(field, { exact: true }).fill(value);
    }
    await dialog.getByRole("button", { name: "Continue to payment" }).click();
    await expect(dialog.getByLabel("Test card number")).not.toBeEditable();
    await dialog.getByRole("button", { name: "Edit details" }).click();
    await expect(dialog.getByLabel("Full name")).toHaveValue("Test Member");
    await dialog.getByRole("checkbox", { name: /DEXA/ }).uncheck();
    await dialog.getByRole("button", { name: "Continue to payment" }).click();
    await expect(total).toContainText("$650");
    await dialog
      .getByRole("button", { name: "Complete test checkout" })
      .click();
    await expect(dialog.getByText(/No payment was taken/)).toBeVisible();
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole("button", { name: "Build my plan" }).click();
    await expect(dialog.getByLabel("Full name")).toHaveValue("");
    await expect(total).toContainText("$400");
  });
}
