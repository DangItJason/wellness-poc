import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("V3 banner and hero both lead to membership with Become a member", async ({
  page,
}) => {
  for (const area of [
    page.getByRole("banner"),
    page.getByRole("region", { name: "More life. More you." }),
  ]) {
    await page.goto("/v3/");
    const link = area.getByRole("link", {
      name: "Become a member",
      exact: true,
    });
    await expect(link).toHaveText("Become a member");
    await link.click();
    await expect(page).toHaveURL(/\/v3\/membership\/?$/);
  }
});

test("V3 homepage and sharing dialog meet automated WCAG A and AA checks", async ({
  page,
}) => {
  await page.goto("/v3/");
  await expect(page.locator("h1")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const sharing of [false, true]) {
    if (sharing) {
      await page.getByRole("button", { name: "Preview sharing" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
  }
});

for (const width of [390, 1280]) {
  test(`V3 header anchors clear the fixed header at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/v3/");
    const header = page.getByRole("banner");
    const main = page.getByRole("main");
    await expect(main.getByRole("region")).toHaveCount(4);
    await expect(main.locator("h1")).toHaveText(/More life\.\s*More you\./);
    await expect(main.getByRole("heading", { level: 2 })).toHaveText([
      /Two blood panels\.\s*Six areas of health\./,
      /Bring your results to\s*a doctor you choose\./,
      /Still hiking at 80\./,
    ]);
    await expect(
      main.getByText("Membership preview", { exact: true }),
    ).toBeVisible();
    await expect(main.getByRole("term")).toHaveText([
      "Whole Body",
      "Direct Primary Care",
      "$400",
    ]);
    await expect(main.getByRole("definition")).toHaveText([
      "Tested 2x per year",
      "Year-round access",
      "Per year",
    ]);
    await expect(main).not.toContainText("160+");
    await expect(
      page.getByRole("img", { name: "Quest Diagnostics" }),
    ).toBeVisible();

    for (const [label, hash, text] of [
      ["What we test", "#what-we-test", "Two blood panels"],
      ["Find a doctor", "#find-a-doctor", "Bring your results"],
    ]) {
      if (width === 390)
        await header
          .getByRole("button", { name: "Menu", exact: true })
          .press("Enter");
      await header
        .getByRole("link", { name: label, exact: true })
        .press("Enter");
      await expect(page).toHaveURL(new RegExp(hash + "$"));
      const heading = main.getByRole("heading", {
        name: new RegExp(text, "i"),
      });
      await expect(heading).toBeInViewport({ ratio: 1 });
      await expect
        .poll(async () => {
          const bounds = await header.boundingBox();
          return (
            (await heading.boundingBox())!.y >= bounds!.y + bounds!.height - 1
          );
        })
        .toBe(true);
    }
  });
}

test("The mobile prevention timeline opens the selected LDL report and restores it on Back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/v3/");
  const timeline = page.getByRole("region", { name: "Still hiking at 80." });
  await expect(timeline.getByRole("heading", { level: 2 })).toHaveAttribute(
    "id",
    "prevention",
  );
  const readings = timeline.getByRole("group", { name: /Choose a result/ });
  await expect(readings.getByRole("button")).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  for (const [date, value, title] of [
    ["Dec 3, 2026", "118", "A year together"],
    ["Dec 3, 2025", "132", "A starting point"],
    ["Jun 3, 2026", "126", "Six months in"],
  ]) {
    const reading = timeline.getByRole("button", { name: new RegExp(date) });
    await expect(reading).toHaveAccessibleName(new RegExp(value + " mg/dL"));
    if (date !== "Dec 3, 2026") await reading.click();
    await expect(reading).toHaveAttribute("aria-pressed", "true");
    await expect(readings.getByRole("button", { pressed: true })).toHaveCount(
      1,
    );
    await expect(
      timeline.getByRole("heading", { level: 3, name: title }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  const report = timeline.getByRole("link", { name: "View blood panel" });
  await report.press("Enter");
  await expect(page).toHaveURL(
    (url) =>
      /\/v3\/my-health\/blood-tests\/?$/.test(url.pathname) &&
      url.searchParams.get("date") === "2026-06-03" &&
      url.searchParams.get("metric") === "ldl" &&
      url.hash === "#ldl-trend",
  );
  await expect(page.getByRole("main")).toContainText(
    "Fictional sample · Jo Ann",
  );
  await expect(page.locator("#ldl-trend")).toContainText(/126\s*mg\/dL/);
  await page.goBack();
  await expect(report).toBeFocused();
  await expect(
    readings.getByRole("button", { pressed: true }),
  ).toHaveAccessibleName(/Jun 3, 2026/);
});

test("Marker details preserve the original scroll position and keyboard focus", async ({
  page,
}) => {
  await page.goto("/v3/");
  const apo = page.getByRole("button", { name: "ApoB", exact: true });
  const dialog = page.getByRole("dialog", { name: "Find Your Marker" });
  await page.evaluate(() => document.fonts.ready);
  await apo.scrollIntoViewIfNeeded();
  await apo.focus();
  const original = await page.evaluate(() => scrollY);
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("searchbox")).toHaveValue("ApoB");
  await expect(dialog.getByText(/Apolipoprotein B/)).toBeVisible();
  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(apo).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeCloseTo(original, 0);

  const all = page.getByRole("button", { name: "See all tests" });
  await all.click();
  const search = dialog.getByRole("searchbox");
  await expect(search).toHaveValue("");
  await search.fill("TSH");
  await expect(dialog).toContainText("Tests by clinician request");
  await expect(dialog).not.toContainText("Complete blood count");
  await page.keyboard.press("Escape");
  await expect(all).toBeFocused();
});

test("The LDL example opens the dated trend, its guide and a direct way back", async ({
  page,
}) => {
  await page.goto("/v3/");
  await page.evaluate(() => document.fonts.ready);
  await page
    .getByRole("banner")
    .getByRole("link", { name: "What we test" })
    .click();
  const heading = page.getByRole("heading", { name: /Two blood panels/ });
  await expect(heading).toBeFocused();
  const position = await page.evaluate(() => scrollY);
  const example = page.getByRole("link", {
    name: /See how a change in LDL looks/,
  });
  await page.keyboard.press("Tab");
  await expect(example).toBeFocused();
  await page.keyboard.press("Enter");
  const panel = page.locator("#ldl-trend");
  await expect(panel).toBeInViewport();
  await expect(page.getByRole("main")).toContainText(
    "Fictional sample · Jo Ann",
  );
  await expect(panel).toContainText("Dec 3, 2026");
  await expect(panel).toContainText(/118\s*mg\/dL/);
  await expect(panel).toContainText(/126 mg\/dL on Jun 3, 2026/);
  await expect(panel).toContainText(/diagnos/i);
  await page.getByRole("link", { name: "Read the LDL guide" }).click();
  await expect(page.locator("h1")).toContainText("LDL cholesterol");
  await page.goBack();
  await expect(panel).toBeInViewport();
  await expect(
    page.getByRole("link", { name: "Read the LDL guide" }),
  ).toBeFocused();
  await page.goBack();
  await expect(example).toBeFocused();
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeCloseTo(position, 0);
  await example.click();
  await page.getByRole("link", { name: "Back to what we test" }).click();
  await expect(heading).toBeInViewport({ ratio: 1 });
});

test("Sharing displays just the selected sample contents and cancels locally", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/v3/");
  const open = page.getByRole("button", { name: "Preview sharing" });
  const dialog = page.getByRole("dialog", { name: "Preview sharing" });
  const preview = dialog.getByRole("region", {
    name: "What your doctor would see",
  });
  const requests: string[] = [];
  page.on("request", (req) => {
    if (
      req.method() !== "GET" ||
      ["fetch", "xhr", "ping"].includes(req.resourceType())
    )
      requests.push(req.url());
  });
  await open.click();
  await expect(dialog).toContainText(
    "Sample network · Sharing preview · Nothing will be sent.",
  );
  await expect(preview).toContainText("Lake House Primary Care");
  await expect(preview).toContainText("Dec 3, 2026");
  await expect(preview).toContainText("126 mg/dL");
  await expect(preview).toContainText("118 mg/dL");
  await dialog.getByText(/Choose results/).click();
  await dialog.getByRole("checkbox", { name: /LDL cholesterol/ }).uncheck();
  await expect(preview).not.toContainText(
    /LDL cholesterol|126 mg\/dL|118 mg\/dL/,
  );
  await dialog.getByLabel("Recipient").selectOption("mira-chen");
  await dialog.getByLabel("Sample report").selectOption("dexa:2026-06-03");
  await expect(preview).toContainText("Mira Chen");
  await expect(preview).toContainText("Jun 3, 2026");
  await expect(preview).toContainText("33.5");
  await expect(preview).not.toContainText(/Lake House|LDL cholesterol/);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  expect(requests).toEqual([]);
});

test("Sharing starts from the chosen practice or sample report", async ({
  page,
}) => {
  const open = page.getByRole("button", { name: "Preview sharing" });
  const dialog = page.getByRole("dialog", { name: "Preview sharing" });
  await page.goto("/v3/");
  await page.getByRole("link", { name: "Find a primary care doctor" }).click();
  await page.getByRole("link", { name: "Mira Chen, MD" }).click();
  await open.press("Enter");
  await expect(dialog.getByLabel("Recipient")).toHaveValue("mira-chen");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await page.goBack();
  await expect(
    page.getByRole("button", { name: "Primary care", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.goto("/v3/my-health/dexa?date=2026-06-03");
  await open.click();
  await expect(dialog.getByLabel("Sample report")).toHaveValue(
    "dexa:2026-06-03",
  );
  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(page.getByLabel("Report date", { exact: true })).toHaveValue(
    "2026-06-03",
  );
  await expect(open).toBeFocused();
});

test("Prevention stories start on screen, pause and wrap with the keyboard", async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/v3/");
  const carousel = page.getByRole("group", { name: "Prevention stories" });
  const show = (name: string) =>
    carousel.getByRole("button", { name: `Show ${name}’s story` });
  await expect(show("Jo Ann")).toHaveAttribute("aria-pressed", "true");
  await page.clock.fastForward(15000);
  await expect(show("Jo Ann")).toHaveAttribute("aria-pressed", "true");
  await carousel.scrollIntoViewIfNeeded();
  await expect(carousel).toBeInViewport();
  await page.mouse.move(0, 0);
  await page.clock.runFor(250);
  await page.clock.fastForward(14000);
  await expect(show("Minh")).toHaveAttribute("aria-pressed", "true");
  await carousel.getByRole("button", { name: "Pause slideshow" }).click();
  await page.clock.fastForward(15000);
  await expect(show("Minh")).toHaveAttribute("aria-pressed", "true");
  await carousel.getByRole("button", { name: "Play slideshow" }).click();
  await page.clock.fastForward(14000);
  await expect(show("Renée")).toHaveAttribute("aria-pressed", "true");
  await show("Jo Ann").press("Enter");
  await page.keyboard.press("ArrowLeft");
  await expect(show("Daniel")).toBeFocused();
  await expect(show("Daniel")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(show("Jo Ann")).toBeFocused();
  await expect(show("Jo Ann")).toHaveAttribute("aria-pressed", "true");
  const bounds = await page.locator(".v3-year").boundingBox();
  const y = bounds!.y + 50;
  await page.mouse.move(bounds!.width * 0.85, y);
  await page.mouse.down();
  await page.mouse.move(bounds!.width * 0.65, y, { steps: 5 });
  await page.mouse.up();
  await expect(show("Minh")).toHaveAttribute("aria-pressed", "true");
  await expect(
    carousel.getByRole("button", { name: "Play slideshow" }),
  ).toBeVisible();
});

test("Reduced motion keeps each fictional story, report and sharing preview together", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/v3/#prevention");
  const carousel = page.getByRole("group", { name: "Prevention stories" });
  await expect(
    carousel.getByRole("button", { name: "Play slideshow" }),
  ).toBeVisible();
  for (const [name, metric, value, title] of [
    ["Minh", "vo2", "36.1 mL/kg/min", "Past the bend"],
    ["Renée", "glucose", "101 mg/dL", "A question out loud"],
    ["Daniel", "lean", "51.6 kg", "At ground level"],
  ]) {
    const story = carousel.getByRole("button", {
      name: `Show ${name}’s story`,
    });
    await story.click();
    const dates = page.getByRole("group", { name: /Choose a result/ });
    await expect(dates).toHaveCount(1);
    const june = dates.getByRole("button", { name: `${value} Jun 3, 2026` });
    await june.click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    const link = page.locator("#visit-report");
    await link.press("Enter");
    const trend = page.locator(`#${metric}-trend`);
    await expect(trend).toBeFocused();
    await expect(trend).toContainText("Fictional sample · " + name);
    await expect(trend.locator(".p-result-number")).toHaveText(
      value.replace(" ", ""),
    );
    await trend.getByRole("button", { name: "Preview sharing" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText(name + " · ");
    await expect(dialog).toContainText(value);
    await expect(dialog).not.toContainText("Jo Ann");
    const report = dialog.getByLabel("Sample report");
    await expect(report.locator("option")).toHaveCount(3);
    await report.selectOption({ index: 2 });
    await expect(dialog).toContainText("Dec 3, 2025");
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toBeHidden();
    await page.goBack();
    await expect(link).toBeFocused();
    await expect(june).toHaveAttribute("aria-pressed", "true");
    await expect(story).toHaveAttribute("aria-pressed", "true");
    await link.press("Enter");
    await expect(trend).toBeVisible();
    await page.reload();
    await trend.getByRole("link", { name: `Back to ${name}’s year` }).click();
    await expect(june).toHaveAttribute("aria-pressed", "true");
    await expect(story).toHaveAttribute("aria-pressed", "true");
  }
});
