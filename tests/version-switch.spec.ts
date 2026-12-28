import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 920, 1280]) {
  test(`All three versions are reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    const selector = page.getByRole("navigation", { name: "Website version" });
    for (const [version, next] of [
      ["V1", "V3"],
      ["V3", "V2"],
      ["V2", "V3"],
      ["V3", "V1"],
    ]) {
      if (version === "V3" && width <= 560)
        await page.getByRole("button", { name: "Menu", exact: true }).click();
      await expect(selector).toHaveCount(1);
      await expect(selector.getByRole("link")).toHaveText(["V1", "V2", "V3"]);
      await expect(selector.locator("[aria-current=page]")).toHaveText(version);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await selector.getByRole("link", { name: next }).press("Enter");
      await expect(page).toHaveURL(
        (url) =>
          url.pathname ===
          (next === "V1" ? "/" : "/" + next.toLowerCase() + "/"),
      );
    }
  });
}

test("Version links retain equivalent results without carrying another person's report", async ({
  page,
}) => {
  const selector = page.getByRole("navigation", { name: "Website version" });
  const v3 = selector.getByRole("link", { name: "V3" });
  const v2 = selector.getByRole("link", { name: "V2" });
  await page.goto(
    "/v2/my-health/blood-tests?kit=garden&metric=ldl&date=2026-06-03",
  );
  await v3.click();
  await expect(page).toHaveURL(
    /\/v3\/my-health\/blood-tests\?metric=ldl&date=2026-06-03$/,
  );
  await expect(page.locator(".p-measure-panel > .p-result-number")).toHaveText(
    "126mg/dL",
  );
  await page.goto(
    "/v3/my-health/dexa?from=prevention&story=daniel&metric=lean",
  );
  await expect(v2).toHaveAttribute("href", "/v2/my-health");
  await page.goto("/v3/my-health/blood-tests?imported=1&date=2026-06-03");
  await expect(v2).toHaveAttribute("href", "/v2/my-health");
  await page.goto("/v2/compare/?kit=garden");
  await expect(v3).toHaveAttribute("href", "/v3/");
  await page.goto("/v3/saved/");
  await expect(v2).toHaveAttribute("href", "/v2/");
});
