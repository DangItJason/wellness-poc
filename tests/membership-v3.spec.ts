import { expect, test } from "@playwright/test";

test("V3 shows the $650 blood and DEXA total before asking for details", async ({
  page,
}) => {
  await page.goto("/v3/");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Explore membership", exact: true })
    .click();
  await expect(page).toHaveURL(/\/v3\/membership\/?(\?|$)/);
  const offer = page.locator(".mem-offer");
  await expect(offer).toBeInViewport({ ratio: 1 });
  await expect(offer).toContainText("$400");
  await expect(offer).toContainText(
    "Two comprehensive blood panels and year-round care directory access",
  );
  const build = page.getByRole("button", {
    name: "Build my plan",
    exact: true,
  });
  await build.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  const total = dialog.locator(".mem-total");
  await expect(dialog.getByRole("checkbox", { checked: true })).toHaveCount(0);
  await expect(total).toContainText("$400");
  await expect(dialog.locator("form")).toHaveCount(0);
  await dialog.getByRole("checkbox", { name: /DEXA/ }).check();
  await expect(total).toContainText("$650");
  await expect(dialog.getByRole("checkbox", { name: /VO₂/ })).not.toBeChecked();
  await dialog.getByRole("checkbox", { name: /VO₂/ }).check();
  await expect(total).toContainText("$900");
  await page.keyboard.press("Escape");
  await expect(build).toBeFocused();
  await expect(page).not.toHaveURL(/test=plan/);
});

test("V3 blood markers remain searchable, and Back returns to the same test", async ({
  page,
}) => {
  await page.goto("/v3/membership/");
  const button = page.getByRole("button", {
    name: "Find Your Marker for Blood work",
  });
  await button.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("searchbox").fill("ApoB");
  await expect(dialog.getByText(/Apolipoprotein B/)).toBeVisible();
  await dialog.getByRole("searchbox").fill("LDL");
  await expect(dialog.getByText(/Heart health · Lipid panel/)).toBeVisible();
  await dialog.getByRole("link", { name: /full sample report/ }).click();
  await expect(page).toHaveURL(/\/v3\/my-health\/blood-tests\?from=membership/);
  await expect(page.locator(".p-measure-panel")).toContainText(
    "LDL cholesterol",
  );
  await page.goBack();
  await expect(dialog).toHaveAccessibleName("Blood work");
  await expect(dialog.getByRole("searchbox")).toHaveValue("LDL");
  await page.reload();
  await expect(dialog).toHaveAccessibleName("Blood work");
  await dialog.getByRole("button", { name: /Build my plan/ }).click();
  await expect(dialog.locator(".mem-total")).toContainText("$400");
});

for (const [name, id, width] of [
  ["DEXA", "dexa", 390],
  ["VO₂ max", "vo2-max", 320],
] as const) {
  test(`V3 ${name} selection survives checkout and edits at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/v3/membership/");
    await expect(
      page.getByRole("button", { name: "Play slideshow" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Show dancing" }).click();
    await expect(page.locator('img[data-active="true"]')).toHaveAttribute(
      "src",
      /membership-dance\.webp$/,
    );
    await expect(page.locator('img[data-active="true"]')).toHaveCSS(
      "transition-duration",
      "0s",
    );
    await expect(page.locator(".mem-offer")).toBeInViewport({ ratio: 1 });
    await expect(
      page.getByRole("img", { name: "Quest Diagnostics" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Find Your Marker for " + name })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByRole("link", { name: /full sample report/ }),
    ).toHaveAttribute(
      "href",
      new RegExp("/v3/my-health/" + id + "[?]from=membership"),
    );
    await dialog
      .getByRole("button", { name: "Add " + name + " to my plan" })
      .click();
    await expect(
      dialog.getByRole("checkbox", { name: new RegExp(name) }),
    ).toBeChecked();
    await expect(dialog.getByRole("checkbox", { checked: true })).toHaveCount(
      1,
    );
    await expect(dialog.locator(".mem-total")).toContainText("$650");
    const next = dialog.getByRole("button", { name: "Continue to details" });
    await next.click();
    await dialog.getByRole("button", { name: "Back" }).click();
    await expect(
      dialog.getByRole("checkbox", { name: new RegExp(name) }),
    ).toBeChecked();
    await next.click();
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.method() !== "GET" || request.url().includes("example.com"))
        requests.push(request.url());
    });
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
    await dialog
      .getByRole("button", { name: "Complete test checkout" })
      .click();
    await expect(dialog.getByText(/No payment was taken/)).toBeVisible();
    await expect(dialog.locator(".mem-total")).toContainText("$650");
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(dialog).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
