import { test, expect, type Page } from "@playwright/test";

const pane = (page: Page, version: "V2" | "V3") =>
  page.getByTitle("Panacea " + version, { exact: true }).contentFrame();

test("paired jumps preserve independent live desktop experiences", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/compare-versions");
  const left = pane(page, "V2"),
    right = pane(page, "V3");
  const jumps = page.getByRole("group", { name: "Open in both versions" });
  await expect(page.locator("iframe")).toHaveCount(2);
  for (const frame of [left, right]) {
    await expect(frame.locator("h1")).toContainText("More life.");
    await expect(
      frame.getByRole("navigation", { name: "Website version" }),
    ).toHaveCount(0);
    await expect(frame.locator('[data-kit="coast"]').first()).toBeVisible();
    await expect(
      frame.getByRole("navigation", { name: "Main navigation", exact: true }),
    ).toBeVisible();
    expect(
      await frame
        .locator("body")
        .evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
    ).toBe(true);
  }

  const apo = right.getByRole("button", { name: "ApoB", exact: true });
  await apo.press("Enter");
  await expect(right.getByRole("dialog")).toHaveAccessibleName(
    "Find Your Marker",
  );
  await left
    .getByRole("link", { name: "Find your starting point" })
    .press("Enter");
  const library = left.getByRole("searchbox", {
    name: "Search knowledge library",
  });
  await expect(library).toBeVisible();
  // Closing V3's marker must not go back through V2's newer history entry.
  await right
    .getByRole("button", { name: "Close", exact: true })
    .press("Enter");
  await expect(right.getByRole("dialog")).toBeHidden();
  await expect(library).toBeVisible();
  await expect(right.locator("h1")).toContainText("More life.");
  await right.locator("body").evaluate(() => window.scrollTo(0, 230));
  expect(await left.locator("body").evaluate(() => window.scrollY)).toBe(0);
  expect(
    await right.locator("body").evaluate(() => window.scrollY),
  ).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Open V2 full width" }).press("Enter");
  await expect(right.owner()).toBeHidden();
  await library.fill("LDL");
  await page
    .getByRole("button", { name: "Back to side by side" })
    .press("Enter");
  await expect(left.getByRole("searchbox")).toHaveValue("LDL");
  await expect(right.owner()).toBeVisible();

  for (const [label, route] of [
    ["Membership", "membership/"],
    ["Results", "my-health/"],
    ["Find care", "find-care/"],
    ["Home", ""],
  ]) {
    await jumps.getByRole("button", { name: label }).press("Enter");
    for (const [version, frame] of [
      ["v2", left],
      ["v3", right],
    ] as const) {
      await expect
        .poll(() => frame.locator("h1").evaluate(() => location.pathname))
        .toBe("/" + version + "/" + route);
      await expect(frame.locator("iframe")).toHaveCount(0);
    }
  }
});

test("review data survives jumps only on its own side, and reset leaves normal data intact", async ({
  page,
}) => {
  await page.goto("/v2/");
  await page.evaluate(() => {
    localStorage.setItem(
      "panacea-saved",
      JSON.stringify(["care:lake-primary"]),
    );
    localStorage.setItem("panacea-appearance", "mineral");
    sessionStorage.setItem("unrelated", "untouched");
  });
  await page.goto("/compare-versions/");
  const left = pane(page, "V2"),
    right = pane(page, "V3");
  const care = page.getByRole("button", { name: "Find care", exact: true });
  const saved = (frame: typeof left) =>
    frame.getByRole("button", { name: /save Lake House Primary Care/i });
  await care.click();
  await expect(saved(left)).toHaveAttribute("aria-pressed", "false");
  await saved(left).press("Enter");
  await expect(saved(left)).toHaveAttribute("aria-pressed", "true");
  await expect(saved(right)).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "Home" }).click();
  await expect(left.locator("h1")).toContainText("More life.");
  await care.click();
  await expect(saved(left)).toHaveAttribute("aria-pressed", "true");
  await expect(saved(right)).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(right.locator("h1")).toContainText("More life.");
  await care.click();
  await expect(saved(left)).toHaveAttribute("aria-pressed", "false");
  await expect(saved(right)).toHaveAttribute("aria-pressed", "false");
  expect(
    await page.evaluate(() => [
      localStorage.getItem("panacea-saved"),
      localStorage.getItem("panacea-appearance"),
      sessionStorage.getItem("unrelated"),
    ]),
  ).toEqual([JSON.stringify(["care:lake-primary"]), "mineral", "untouched"]);
});

test("phone switch keeps both positions and state without squeezing either page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/compare-versions");
  const left = pane(page, "V2"),
    right = pane(page, "V3");
  const toggle = page.getByRole("group", { name: "Visible version" });
  await left.getByRole("link", { name: "Find your starting point" }).click();
  const search = left.getByRole("searchbox", {
    name: "Search knowledge library",
  });
  await search.fill("DEXA");
  await left.locator("body").evaluate(() => window.scrollTo(0, 180));
  await toggle.getByRole("button", { name: "V3" }).press("Space");
  await expect(left.owner()).toBeHidden();
  await expect(right.locator("h1")).toContainText("More life.");
  await right
    .getByRole("main")
    .getByRole("link", { name: "Become a member", exact: true })
    .click();
  await expect(right.locator("h1")).not.toContainText("More life.");
  await toggle.getByRole("button", { name: "V2" }).press("Enter");
  await expect(search).toHaveValue("DEXA");
  expect(await left.locator("body").evaluate(() => window.scrollY)).toBe(180);
  await toggle.getByRole("button", { name: "V3" }).click();
  expect(
    await right.locator("body").evaluate(() => location.pathname),
  ).toContain("/v3/membership");
  await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("sample reports stay in their own pane through navigation and expansion", async ({
  page,
}) => {
  await page.goto("/compare-versions");
  await page.getByRole("button", { name: "Membership", exact: true }).click();
  const left = pane(page, "V2"),
    right = pane(page, "V3");
  const marker = (frame: typeof left) =>
    frame.getByRole("button", { name: "Find Your Marker for DEXA" });
  await marker(left).press("Enter");
  await marker(right).press("Enter");
  await left.getByRole("link", { name: /full sample report/ }).press("Enter");
  await expect(left.locator(".p-measure-panel")).toBeVisible();
  await expect(right.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Open V3 full width" }).press("Enter");
  await expect(left.owner()).toBeHidden();
  await right.getByRole("link", { name: /full sample report/ }).press("Enter");
  await expect(right.locator(".p-measure-panel")).toBeVisible();
  await page.getByRole("button", { name: "Back to side by side" }).click();
  for (const [version, frame] of [
    ["v2", left],
    ["v3", right],
  ] as const) {
    expect(await frame.locator("h1").evaluate(() => location.pathname)).toBe(
      "/" + version + "/my-health/dexa",
    );
  }
  expect(page.context().pages()).toHaveLength(1);
});
