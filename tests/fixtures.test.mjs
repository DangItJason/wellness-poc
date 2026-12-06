import { test } from "node:test";
import assert from "node:assert/strict";
import { articles, topics } from "../src/data/articles.ts";
import { blood, vo2, dexa, dates, difference } from "../src/data/results.ts";
test("editorial collection is complete, varied, and correctly timed", () => {
  assert.equal(articles.length, 12);
  assert.equal(new Set(articles.map((a) => a.slug)).size, 12);
  for (const topic of topics)
    assert.ok(articles.filter((a) => a.category === topic).length >= 2, topic);
  for (const [kind, n] of [
    ["short", 3],
    ["standard", 6],
    ["long", 3],
  ])
    assert.equal(articles.filter((a) => a.length === kind).length, n);
  for (const a of articles) {
    const [lo, hi] =
      a.length === "short"
        ? [350, 450]
        : a.length === "standard"
          ? [600, 800]
          : [1000, 1300];
    assert.ok(a.words >= lo && a.words <= hi, `${a.slug}: ${a.words}`);
    assert.equal(a.minutes, Math.ceil(a.words / 220));
    assert.equal(a.related.length, 3);
    assert.ok(!a.related.includes(a.id));
    for (const id of a.related) assert.ok(articles.some((x) => x.id === id));
  }
  const types = new Set(articles[0].blocks.map((b) => b.type));
  for (const type of [
    "h2",
    "h3",
    "paragraph",
    "list",
    "quote",
    "callout",
    "image",
    "table",
  ])
    assert.ok(types.has(type));
});
test("fixed histories, units, totals, and percentage changes are consistent", () => {
  assert.equal(blood.length, 8);
  assert.equal(dates.length, 3);
  assert.deepEqual(vo2.values, [35.6, 37.1, 36.8]);
  for (let i = 0; i < 3; i++) {
    const total = dexa.slice(0, 3).reduce((sum, m) => sum + m.values[i], 0);
    assert.equal(Number(total.toFixed(1)), dexa[3].values[i]);
    assert.equal(
      Number(((dexa[0].values[i] / total) * 100).toFixed(1)),
      dexa[4].values[i],
    );
  }
  assert.deepEqual(dexa[4].values, [24, 23.6, 23.2]);
  assert.equal(
    difference(blood[4], 2),
    "-0.1 percentage points from previous sample",
  );
  assert.equal(difference(vo2, 0), "No earlier sample");
});
