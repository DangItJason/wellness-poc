import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const [version, width] of [
  ["", 390],
  ["/v2", 1440],
  ["/v2", 320],
] as const) {
  test(`Annual membership at ${width}px on ${version || "V1"}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(version + "/membership");
    const main = page.getByRole("main");
    await main.getByText(/Panacea’s extended panel/).click();
    await expect(main.getByText(/Apolipoprotein B/)).toBeVisible();
    for (const label of ["VO₂ max", "DEXA", "Care directory", "Blood work"]) {
      const button = main.getByRole("button", { name: new RegExp(label) });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await expect(page.locator("body")).not.toContainText(
      /preview|prototype|proposed|six months|6 months/i,
    );
    await expect(
      main.getByRole("table", { name: "Sample results" }),
    ).toBeVisible();
    await expect(main.getByText("$900")).toBeVisible();
    await main.getByRole("button", { name: "See what’s included" }).click();
    await expect(
      main.getByRole("button", { name: /Blood work/ }),
    ).toBeFocused();
    await expect(main.locator("dialog, form, select")).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .include(".mem-page")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
  });
}
