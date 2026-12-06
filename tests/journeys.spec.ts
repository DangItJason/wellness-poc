import { test, expect } from "@playwright/test";
import { articles } from "../src/data/articles";
const routes = [
  "/",
  "/learn",
  "/learn/lorem-vitae",
  "/assessments",
  "/assessments/blood-tests",
  "/assessments/vo2-max",
  "/assessments/dexa",
  "/my-health",
  "/my-health/blood-tests",
  "/my-health/vo2-max",
  "/my-health/dexa",
  "/primary-care",
];
test.setTimeout(60000);

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});
test("education: load more, composed discovery, empty state, and browser Back", async ({
  page,
}) => {
  await page.goto("/learn");
  await expect(page.locator(".archive .story")).toHaveCount(6);
  await page.getByRole("button", { name: "Load more", exact: true }).click();
  await expect(page.locator(".archive .story")).toHaveCount(9);
  await page.getByRole("button", { name: "Recovery", exact: true }).click();
  await expect(page.locator(".archive .story")).toHaveCount(2);
  await expect(page.locator(".featured-story")).toHaveCount(0);
  await page
    .getByRole("searchbox", { name: "Search articles", exact: true })
    .fill("quiet break");
  await expect(page.locator(".archive .story")).toHaveCount(1);
  await page
    .getByRole("link", {
      name: "What a quiet break can—and cannot—do",
      exact: true,
    })
    .click();
  await expect(page.locator("h1")).toHaveText(
    "What a quiet break can—and cannot—do",
  );
  await page.goBack();
  await expect(
    page.getByRole("searchbox", { name: "Search articles", exact: true }),
  ).toHaveValue("quiet break");
  await expect(
    page.getByRole("button", { name: "Recovery", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("searchbox", { name: "Search articles", exact: true })
    .fill("no-matching-story");
  await expect(
    page.getByText("0 articles found", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .first()
    .click();
  await expect(page.locator(".featured-story")).toBeVisible();
});
test("saved reading list persists and composes with topics", async ({
  page,
}) => {
  await page.goto("/learn");
  await page
    .getByRole("button", {
      name: "Save Making room for movement in an ordinary week",
      exact: true,
    })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: "Unsave Making room for movement in an ordinary week",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Saved 1", exact: true }).click();
  await expect(page.locator(".archive .story")).toHaveCount(1);
  await page.getByRole("button", { name: "Recovery", exact: true }).click();
  await expect(page.locator(".archive .story")).toHaveCount(0);
  await page.getByRole("button", { name: "All topics", exact: true }).click();
  await page
    .getByRole("button", {
      name: "Unsave Making room for movement in an ordinary week",
      exact: true,
    })
    .click();
  await expect(
    page.getByText("Your reading list starts here.", { exact: true }),
  ).toBeVisible();
});
test("reading: all blocks, section navigation, progress, and related links", async ({
  page,
}) => {
  await page.goto("/learn/numeri-narrant");
  for (const selector of [
    "h2",
    "h3",
    "p",
    "ul",
    "blockquote",
    ".article-callout",
    "figure",
    "table",
  ])
    await expect(
      page.locator(".article-body " + selector).first(),
    ).toBeAttached();
  await page.locator('.desktop-toc a[href="#section-3"]').click();
  await expect(page).toHaveURL(/#section-3$/);
  await expect(
    page.locator('.desktop-toc a[href="#section-3"]'),
  ).toHaveAttribute("aria-current", "location");
  expect(
    Number(await page.getByRole("progressbar").getAttribute("aria-valuenow")),
  ).toBeGreaterThan(0);
  await page.locator(".related").scrollIntoViewIfNeeded();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "100",
  );
  await expect(page.locator(".related .story")).toHaveCount(3);
  await page.locator(".related .story h3 a").first().click();
  await expect(page.locator("h1")).not.toHaveText(
    "What a DEXA scan report actually measures",
  );
});
test("blood: date, biomarker search, history, and percentage points", async ({
  page,
}) => {
  await page.goto("/assessments/blood-tests");
  await page
    .getByRole("link", { name: "View Jane’s results", exact: true })
    .click();
  await expect(page.locator(".selected-value strong")).toHaveText("188");
  await page
    .getByLabel("Report date", { exact: true })
    .selectOption("2026-06-03");
  await expect(page.locator(".selected-value strong")).toHaveText("190");
  await page
    .getByRole("searchbox", { name: "Search biomarkers", exact: true })
    .fill("hba");
  await page.getByRole("button", { name: /^HbA1c/ }).click();
  await expect(page.locator(".selected-value strong")).toHaveText("5.5");
  await expect(page.locator(".metric-comparison")).toHaveText(
    "+0.1 percentage points from previous result",
  );
  await page
    .getByLabel("Report date", { exact: true })
    .selectOption("2025-12-03");
  await expect(page.locator(".metric-comparison")).toHaveText(
    "No earlier result",
  );
  await expect(page.locator(".result-table .current-row")).toContainText(
    "5.4 %",
  );
});
test("VO2: chart and date controls share selected data", async ({ page }) => {
  await page.goto("/my-health/vo2-max");
  await expect(page.locator(".selected-value")).toContainText("36.8");
  await expect(page.locator(".metric-comparison")).toHaveText(
    "-0.3 mL/kg/min from previous result",
  );
  await page.getByRole("button", { name: "Jun 3, 2026", exact: true }).click();
  await expect(page.getByLabel("Report date", { exact: true })).toHaveValue(
    "2026-06-03",
  );
  await expect(page.locator(".selected-value strong")).toHaveText("37.1");
  await expect(page.locator(".result-table .current-row")).toContainText(
    "37.1 mL/kg/min",
  );
  await page.getByRole("button", { name: "Dec 3, 2025", exact: true }).click();
  await expect(page.locator(".metric-comparison")).toHaveText(
    "No earlier result",
  );
});
test("DEXA: date, components, derived totals, and metric history", async ({
  page,
}) => {
  await page.goto("/my-health/dexa");
  await page
    .getByLabel("Report date", { exact: true })
    .selectOption("2026-06-03");
  await expect(page.locator(".composition-values")).toContainText("75.5 kg");
  await expect(page.locator(".composition-values")).toContainText("23.6 %");
  await page.getByRole("button", { name: /Body fat/ }).click();
  await expect(page.locator(".selected-value strong")).toHaveText("23.6");
  await expect(page.locator(".metric-comparison")).toHaveText(
    "-0.4 percentage points from previous result",
  );
  await expect(page.locator("h1")).toHaveText("DEXA scan");
  await expect(page.locator(".sample-notice")).toContainText(
    "Bone mineral content is not bone mineral density",
  );
});
test("membership always ends at information and has no enrollment controls", async ({
  page,
}) => {
  await page.goto("/");
  const links = page.getByRole("link", {
    name: "Become a Member",
    exact: true,
  });
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of await links.all())
    await expect(link).toHaveAttribute("href", "/primary-care");
  await links.first().click();
  await expect(page.locator("h1")).toHaveText(
    "Support for thelife you want to live.",
  );
  await expect(page.locator("form,input,select,textarea")).toHaveCount(0);
});
test("mobile menu: focus trap, escape, and membership navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Open menu", exact: true });
  await toggle.click();
  const nav = page.getByRole("navigation", {
    name: "Mobile navigation",
    exact: true,
  });
  await expect(
    nav.getByRole("link", { name: "Learn", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Close menu", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    nav.getByRole("link", { name: "Become a Member", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await nav.getByRole("link", { name: "Become a Member", exact: true }).click();
  await expect(page.locator("h1")).toHaveText(
    "Support for thelife you want to live.",
  );
  await expect(page.locator(".mobile-menu")).toHaveCount(0);
});
for (const width of [320, 390, 768, 1440])
  test(`responsive: ${width}px routes have no page overflow or broken media`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `${route} overflows at ${width}`).toBe(false);
      for (const img of await page.locator("img").all()) {
        if (!(await img.isVisible())) continue;
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveJSProperty("complete", true);
        expect(
          await img.evaluate((el: HTMLImageElement) => el.naturalWidth),
          `${route}: missing image`,
        ).toBeGreaterThan(0);
      }
      if (
        ["/", "/learn", "/my-health/dexa", "/learn/lorem-vitae"].includes(route)
      )
        await page.screenshot({
          path: `test-results/views/${width}-${route.replaceAll("/", "_") || "home"}.png`,
          fullPage: true,
        });
    }
  });
test("unknown routes, direct refresh, reduced motion, and keyboard focus", async ({
  page,
}) => {
  await page.goto("/learn/missing-article");
  await expect(page.locator("h1")).toContainText("way back");
  await page.goto("/missing");
  await expect(page.locator("h1")).toContainText("way back");
  await page.goto("/learn/lorem-vitae");
  await page.reload();
  await expect(page.locator("h1")).toHaveText(
    "Making room for movement in an ordinary week",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".save-button").first()).toHaveCSS(
    "transition-duration",
    "0s",
  );
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content", exact: true }),
  ).toBeFocused();
});

test("accessibility: major templates have no automated WCAG A/AA violations", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/",
      "/learn",
      "/learn/lorem-vitae",
      "/my-health/blood-tests",
      "/my-health/dexa",
      "/primary-care",
    ]) {
      await page.goto(route);
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        result.violations,
        `${width} ${route}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
    }
  }
});

for (const { category, slug, title } of articles)
  test(`published education: ${title}`, async ({ page }) => {
    await page.goto("/learn");
    await page.getByRole("button", { name: category, exact: true }).click();
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/learn/${slug}$`));
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page).toHaveTitle(`${title} — Brand`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      articles.find((a) => a.slug === slug)!.excerpt!,
    );
    await expect(page.locator(".editorial-status")).toContainText(
      "Not clinically reviewed",
    );
    await expect(page.locator(".article-byline")).toContainText(
      "AI-drafted educational article",
    );
    await expect(page.locator(".article-body")).not.toContainText(
      "Lorem ipsum",
    );
    expect(await page.locator(".article-citation").count()).toBeGreaterThan(0);
    for (const link of await page.locator(".article-citation").all())
      await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(page.locator(".article-end")).toHaveCount(0);
    await page.locator('.desktop-toc a[href="#sources"]').click();
    await expect(page).toHaveURL(/#sources$/);
    await page.reload();
    await expect(page.locator("h1")).toHaveText(title);
    await expect(page).toHaveTitle(`${title} — Brand`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      articles.find((a) => a.slug === slug)!.excerpt!,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
    ).toBe(true);
  });

test("biomarker guides: all eight explain the marker without changing the report", async ({
  page,
}) => {
  const { blood } = await import("../src/data/results");
  await page.goto("/my-health/blood-tests?date=2026-06-03&metric=hdl");
  const originalURL = page.url();
  for (const marker of blood) {
    const trigger = page.getByRole("button", {
      name: `About ${marker.name}`,
      exact: true,
    });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: marker.name, exact: true });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: marker.name, exact: true }),
    ).toBeFocused();
    for (const title of [
      "What it measures",
      "How to read it in context",
      "What can affect it",
      "Useful questions to ask",
      "Source and further reading",
    ])
      await expect(
        dialog.getByRole("heading", { name: title, exact: true }),
      ).toBeVisible();
    await expect(dialog.locator("li")).toHaveCount(2);
    await expect(dialog.getByRole("link")).toHaveAttribute(
      "href",
      /^https:\/\/(medlineplus.gov|www.niddk.nih.gov)\//,
    );
    await expect(dialog).toContainText("not clinically reviewed");
    expect(page.url()).toBe(originalURL);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator(".selected-value strong")).toHaveText("56");
  }
  await page.getByRole("searchbox", { name: "Search biomarkers" }).fill("hba");
  await page.getByRole("button", { name: /^HbA1c/ }).click();
  await page
    .getByRole("button", { name: "Learn about this marker", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "HbA1c", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close biomarker guide" }).click();
  await expect(
    page.getByRole("button", { name: "Learn about this marker", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("searchbox", { name: "Search biomarkers" }),
  ).toHaveValue("hba");
  await expect(page.locator(".selected-value strong")).toHaveText("5.5");
});

test("biomarker guides: mobile reading, keyboard containment, dismissal, and accessibility", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/my-health/blood-tests");
  const trigger = page.getByRole("button", {
    name: "About High-sensitivity CRP",
    exact: true,
  });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", {
    name: "High-sensitivity CRP",
    exact: true,
  });
  await expect(dialog).toBeVisible();
  expect(await page.locator("body").evaluate((el) => el.style.overflow)).toBe(
    "hidden",
  );
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Shift+Tab");
  expect(
    await dialog.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(true);
  await dialog.getByRole("link").scrollIntoViewIfNeeded();
  await expect(dialog.getByRole("link")).toBeInViewport();
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(
      await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  }
  await page.getByRole("button", { name: "Close biomarker guide" }).click();
  await expect(trigger).toBeFocused();
  expect(await page.locator("body").evaluate((el) => el.style.overflow)).toBe(
    "",
  );
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(2, 2);
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
