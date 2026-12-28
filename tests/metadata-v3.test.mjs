import { test } from "node:test";
import assert from "node:assert/strict";
import { v3Metadata } from "../src/v3/metadata.ts";
import { articles } from "../src/data/articles.ts";
import { providerRecords } from "../src/v2/model.ts";

test("V3 metadata identifies the task, provider or article with or without a trailing slash", () => {
  for (const [path, title] of [
    ["", "More life. More you."],
    ["/membership", "Testing & pricing"],
    ["/my-health", "Understand my results"],
    ["/my-health/import", "Import a sample report"],
    ["/find-care", "Find care"],
    ["/resources/testing", "Testing locations"],
    ...articles.map((a) => ["/learn/" + a.slug, a.title]),
    ...providerRecords.map((p) => ["/find-care/" + p.id, p.name]),
  ]) {
    const meta = v3Metadata("/v3" + path);
    assert.equal(meta.title, title);
    assert.deepEqual(v3Metadata("/v3" + path + "/"), meta);
    assert.doesNotMatch(meta.description, /Jane Doe|Panacea V2/);
  }
  assert.equal(v3Metadata("/v3/compare").title, "Page not found");
});
