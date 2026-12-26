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
    const stack = main.getByRole("region", { name: "Membership benefits" });
    const services = stack.getByRole("region");
    await expect(services).toHaveCount(4);
    const names = ["Blood work", "VO₂ max", "DEXA", "Care directory"];
    let bottom = 0;
    for (const [i, name] of names.entries()) {
      const service = services.nth(i);
      await expect(service).toHaveAccessibleName(name);
      await expect(service.getByRole("heading", { level: 2 })).toBeVisible();
      await expect(service.getByRole("link")).toBeVisible();
      const rect = await service.boundingBox();
      expect(rect!.y).toBeGreaterThanOrEqual(bottom - 1);
      bottom = rect!.y + rect!.height;
    }
    await main.getByText(/Panacea’s extended panel/).click();
    await expect(main.getByText(/Apolipoprotein B/)).toBeVisible();
    await expect(
      services.nth(1).getByRole("heading", { level: 2 }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator("body")).not.toContainText(
      /preview|prototype|proposed|six months|6 months/i,
    );
    await expect(
      main.getByRole("table", { name: "Sample results" }),
    ).toBeVisible();
    await expect(main.getByText("$900")).toBeVisible();
    await main.getByRole("button", { name: "See what’s included" }).click();
    await expect(stack).toBeFocused();
    await expect(stack).toBeInViewport();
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
