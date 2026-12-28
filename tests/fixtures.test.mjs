import { test } from "node:test";
import assert from "node:assert/strict";
import { articles, topics } from "../src/data/articles.ts";
import { blood, vo2, dexa, dates, difference } from "../src/data/results.ts";
import { labGroups, markerAreas } from "../src/membership-panels.ts";

test("V3 marker links resolve to included panel rows, excluding clinician-requested tests", () => {
  const [core, extended] = labGroups;
  const included = new Set([...core.items, ...extended.items]);
  assert.equal(markerAreas.length, 6);
  const aliases = {
    "LDL cholesterol": "LDL",
    "HDL cholesterol": "HDL",
    "White blood cells": "white blood cell",
    Platelets: "platelet count",
    "Free T4": "Free thyroxine (T4)",
  };
  for (const area of markerAreas) {
    for (const [label, row] of area.markers) {
      assert.ok(included.has(row), label);
      assert.ok(
        row[1].toLowerCase().includes((aliases[label] ?? label).toLowerCase()),
        label,
      );
    }
  }
});

test("editorial collection is complete, varied, and correctly timed", () => {
  assert.equal(articles.length, 12);
  assert.equal(new Set(articles.map((a) => a.slug)).size, 12);
  for (const topic of topics)
    assert.ok(articles.filter((a) => a.category === topic).length >= 2, topic);
  const published = articles.filter((a) => a.status === "educational");
  assert.equal(published.length, 12);
  for (const topic of topics)
    assert.ok(published.filter((a) => a.category === topic).length >= 2);
  for (const a of articles) {
    const [lo, hi] =
      a.length === "short"
        ? [350, 450]
        : a.length === "standard"
          ? [600, 800]
          : [1000, 1300];
    if (!a.status)
      assert.ok(a.words >= lo && a.words <= hi, `${a.slug}: ${a.words}`);
    else {
      assert.ok(a.words >= 350, `${a.slug}: incomplete post`);
      assert.ok(a.excerpt && a.learningOutcome && a.sourceChecked);
      assert.equal(a.clinicalReview, "Not clinically reviewed");
      assert.ok(!/lorem ipsum/i.test(JSON.stringify(a.blocks)));
      assert.ok(a.blocks.some((b) => b.id === "sources"));
      assert.ok(a.blocks.some((b) => b.links?.length));
      const headings = a.blocks.filter(
        (b) => b.type === "h2" || b.type === "h3",
      );
      assert.equal(new Set(headings.map((h) => h.id)).size, headings.length);
      const words = a.blocks
        .flatMap((b) => [
          b.text || "",
          ...(b.items || []),
          ...(b.rows || []).flat(),
          ...(b.links || []).map((l) => l.label),
        ])
        .join(" ")
        .trim()
        .split(/\s+/).length;
      assert.equal(a.words, words);
      for (const id of a.related)
        assert.equal(articles.find((x) => x.id === id)?.status, "educational");
    }
    assert.equal(a.minutes, Math.ceil(a.words / 220));
    assert.equal(a.related.length, 3);
    assert.ok(!a.related.includes(a.id));
    for (const id of a.related) assert.ok(articles.some((x) => x.id === id));
  }
  const types = new Set(articles[8].blocks.map((b) => b.type));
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
    "-0.1 percentage points from previous result",
  );
  assert.equal(difference(vo2, 0), "No earlier result");
});
