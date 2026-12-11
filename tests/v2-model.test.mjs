import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ageAt,
  parseReport,
  sampleReport,
  reportErrors,
  glucoseContext,
} from "../src/v2/model.ts";
test("measurement age respects the birthday and unavailable values", () => {
  assert.equal(ageAt("1974-08-18", "2025-12-03"), 51);
  assert.equal(ageAt("1974-08-18", "2026-06-03"), 51);
  assert.equal(ageAt("1974-08-18", "2026-12-03"), 52);
  assert.equal(ageAt("", "2026-12-03"), null);
  assert.equal(ageAt("2027-01-01", "2026-12-03"), null);
});
test("all three supplied formats retain their own measurements and provenance", () => {
  for (const kind of ["blood-tests", "dexa", "vo2-max"]) {
    const r = sampleReport(kind),
      parsed = parseReport(JSON.stringify(r));
    assert.deepEqual(parsed, r);
    assert.deepEqual(reportErrors(parsed), []);
    assert.equal(parsed.type, kind);
  }
});
test("import rejects malformed containers, dates and missing provenance", () => {
  for (const value of [
    "not json",
    "null",
    "[]",
    JSON.stringify({ ...sampleReport(), date: "2026-02-30" }),
    JSON.stringify({ ...sampleReport(), method: "" }),
    JSON.stringify({ ...sampleReport(), schema: 2 }),
    JSON.stringify({ ...sampleReport(), rows: [] }),
  ])
    assert.throws(() => parseReport(value));
});
test("review retains unresolved fields and blocks missing units, values, duplicates and excluded-only reports", () => {
  const r = parseReport(
    JSON.stringify({ ...sampleReport(), rows: [{ id: "ldl", value: 121.25 }] }),
  );
  assert.equal(r.rows[0].value, "121.25");
  assert.equal(r.rows[0].unit, "");
  assert.equal(reportErrors(r).length, 1);
  r.rows[0].unit = "mg/dL";
  assert.equal(reportErrors(r).length, 0);
  r.rows[0].value = "";
  assert.equal(reportErrors(r).length, 1);
  r.rows[0].value = "Infinity";
  assert.equal(reportErrors(r).length, 1);
  r.rows[0].value = "-1";
  assert.equal(reportErrors(r).length, 1);
  r.rows[0].value = "121.25";
  r.rows.push({ ...r.rows[0] });
  assert.match(reportErrors(r).join(" "), /only once/);
  r.rows.forEach((v) => (v.excluded = true));
  assert.match(reportErrors(r).join(" "), /at least one/);
});
test("units, unknown analytes and assessment types cannot cross silently", () => {
  const r = sampleReport();
  r.rows = [{ id: "vo2", value: "31", unit: "mL/kg/min" }];
  assert.match(reportErrors(r)[0], /recognized/);
  r.rows = [{ id: "glucose", value: "5.1", unit: "mmol/L" }];
  assert.match(reportErrors(r)[0], /No automatic unit conversion/);
});
test("screening boundaries do not introduce demographic adjustments", () => {
  assert.match(glucoseContext("hba1c", 5.69), /Below/);
  assert.match(glucoseContext("hba1c", 5.7), /prediabetes screening band/);
  assert.match(glucoseContext("hba1c", 6.5), /confirmation/);
  assert.match(glucoseContext("glucose", 99), /Below/);
  assert.match(glucoseContext("glucose", 100), /screening band/);
  assert.match(glucoseContext("glucose", 126), /confirmation/);
  assert.equal(glucoseContext("ldl", 120), "");
});

test("vendor menus have complete, internally consistent nutrition and ingredient records", async () => {
  const { foods, calories } = await import("../src/v2/profiles.ts");
  const { existsSync } = await import("node:fs");
  const ids = new Set();
  for (const vendor of foods) {
    assert.equal(vendor.menu.length, 3);
    assert.ok(vendor.story.join(" ").length > 350);
    for (const dish of vendor.menu) {
      assert.ok(!ids.has(dish.id));
      ids.add(dish.id);
      assert.ok(dish.ingredients.length >= 8);
      assert.ok(dish.fiber <= dish.carbs);
      assert.ok(calories(dish) > 250 && calories(dish) < 900);
      assert.ok(
        existsSync(
          new URL("../public/images/" + dish.image + ".jpg", import.meta.url),
        ),
      );
    }
  }
  assert.equal(ids.size, 9);
});

test("personal stack starts with resolvable resources in all six areas", async () => {
  const { initialStack, stackResources, stackCategories } =
    await import("../src/v2/stack.ts");
  assert.equal(
    new Set(stackResources.map((r) => r.id)).size,
    stackResources.length,
  );
  for (const id of initialStack)
    assert.ok(stackResources.some((r) => r.id === id));
  for (const category of stackCategories)
    assert.ok(
      stackResources.some(
        (r) => r.category === category.id && initialStack.includes(r.id),
      ),
    );
});

test("invented peer comparisons cover every sample metric and never apply to imports or unmatched ages", async () => {
  const { illustrativePeer, illustrativePeers, illustrativeNote } =
    await import("../src/v2/illustrativeContext.ts");
  const { measures } = await import("../src/v2/model.ts");
  assert.match(illustrativeNote, /made up/);
  for (const metric of measures) {
    const peer = illustrativePeer(metric.id, 52, "Female", false);
    assert.ok(peer);
    assert.ok(peer.band[0] <= peer.median && peer.median <= peer.band[1]);
    assert.equal(illustrativePeer(metric.id, 52, "Female", true), undefined);
    assert.equal(illustrativePeer(metric.id, 64, "Female", false), undefined);
    assert.equal(illustrativePeer(metric.id, null, "Female", false), undefined);
    assert.equal(illustrativePeer(metric.id, 52, "Male", false), undefined);
  }
  assert.equal(Object.keys(illustrativePeers).length, measures.length);
});
