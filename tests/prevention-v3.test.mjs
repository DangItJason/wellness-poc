import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dates, measures } from "../src/v2/model.ts";
import {
  stories,
  storyExcerpt,
  visitReport,
} from "../src/v3/prevention-stories.ts";

test("Each V3 prevention story has a unique person, photograph, marker and three visit notes", () => {
  assert.equal(stories.length, 4);
  for (const entries of [
    stories.map((s) => s.id),
    stories.map((s) => s.name),
    stories.map((s) => s.photo),
    stories.map((s) => s.marker.id),
  ]) {
    assert.equal(new Set(entries).size, stories.length);
  }
  for (const story of stories) {
    assert.ok(
      existsSync(new URL("../public/images/" + story.photo, import.meta.url)),
    );
    assert.equal(story.visits.length, dates.length);
    assert.equal(story.marker.values.length, dates.length);
    assert.ok(story.marker.values.every(Number.isFinite));
    assert.ok(story.visits.every((visit) => visit.title && visit.note));
  }
});

test("The story link resolves to its own report series without changing default measurements", () => {
  for (const story of stories) {
    for (const date of dates) {
      const url = new URL(visitReport(story, date), "https://example.org");
      assert.equal(url.pathname, "/v3/my-health/" + story.marker.kind);
      assert.equal(url.searchParams.get("date"), date);
      assert.equal(url.searchParams.get("from"), "prevention");
      assert.equal(url.searchParams.get("metric"), story.marker.id);
      assert.equal(url.hash, "#" + story.marker.id + "-trend");
      const excerpt = storyExcerpt(
        url.searchParams.get("story"),
        story.marker.kind,
      );
      const original = measures.find((m) => m.id === story.marker.id);
      if (story.name === "Jo Ann") {
        assert.equal(excerpt, undefined);
        assert.equal(story.marker, original);
      } else {
        assert.equal(excerpt, story);
        assert.notDeepEqual(excerpt.marker.values, original.values);
        assert.deepEqual(
          { ...excerpt.marker, values: original.values },
          original,
        );
      }
    }
  }
  assert.equal(storyExcerpt("minh", "dexa"), undefined);
  assert.equal(storyExcerpt("imported", "blood-tests"), undefined);
});
