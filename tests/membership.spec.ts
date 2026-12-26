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
      await expect(
        service.getByRole(i === 0 ? "button" : "link"),
      ).toBeVisible();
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
    await expect(main.getByText("$900")).toBeVisible();
    const panels = main.getByRole("button", {
      name: "View panels for blood work",
    });
    await panels.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByText(/Panacea’s extended panel/).click();
    await expect(dialog.getByText(/Apolipoprotein B/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panels).toBeFocused();
    await main.getByRole("button", { name: "See sample results" }).click();
    await expect(
      dialog.getByRole("table", { name: "Sample results" }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close sample results" }).click();
    await expect(dialog).toHaveCount(0);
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
  const price = page.getByText("$900", { exact: true });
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
