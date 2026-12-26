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
    const preview = main
      .getByRole("button", { name: "Preview signup" })
      .first();
    await preview.click();
    const modal = page.getByRole("dialog");
    await modal.getByLabel("Start membership").selectOption("11");
    const first = await modal
      .getByRole("combobox")
      .locator("option:checked")
      .innerText();
    const second = new Date("1 " + first);
    second.setMonth(second.getMonth() + 6);
    await modal.getByText("Review membership").click();
    await expect(modal.getByText(first)).toBeVisible();
    await expect(
      modal.getByText(
        second.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      ),
    ).toBeVisible();
    await expect(modal.getByText("$900")).toBeVisible();
    await modal.getByText("Finish preview").click();
    await expect(modal).toHaveCount(0);
    await expect(preview).toBeFocused();
    await preview.click();
    await page.keyboard.press("Escape");
    await expect(modal).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page })
      .include(".mem-page")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
  });
}
