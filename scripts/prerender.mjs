import { readFile, writeFile, mkdir } from "node:fs/promises";
import { metadataForPath } from "../src/metadata.ts";
import { v3Metadata } from "../src/v3/metadata.ts";
import { v2GroupTitles } from "../src/v2/labels.ts";
import { BRAND } from "../src/config.ts";
import { articles } from "../src/data/articles.ts";
// Explicit static entry points let GitHub Pages serve known deep links with HTTP 200.
const routes = [
  "v2",
  "v2/stack",
  "v2/membership",
  "membership",
  ...[
    "learn",
    "learn/glossary",
    "learn/ldl-cholesterol",
    "learn/a1c-and-glucose",
    "learn/vo2-peak",
    "my-health",
    "my-health/profile",
    "my-health/import",
    "my-health/blood-tests",
    "my-health/dexa",
    "my-health/vo2-max",
    "find-care",
    "find-care/lake-primary",
    "find-care/green-mountain-pt",
    "find-care/mira-chen",
    "find-care/elena-rivera",
    "resources",
    "resources/testing",
    "resources/movement",
    "resources/movement/north-shore-strength",
    "resources/movement/the-slow-room",
    "resources/movement/trailside-movement",
    "resources/supplements",
    "resources/supplements/vitamin-d",
    "resources/supplements/creatine",
    "resources/supplements/supplement-labels",
    "resources/food",
    "resources/food/intervale-market",
    "resources/food/everyday-kitchen",
    "resources/food/orchard-pantry",
    "compare",
    ...articles.map((a) => `learn/${a.slug}`),
  ].map((p) => `v2/${p}`),
  "learn",
  "assessments",
  "assessments/blood-tests",
  "assessments/vo2-max",
  "assessments/dexa",
  "my-health",
  "my-health/blood-tests",
  "my-health/vo2-max",
  "my-health/dexa",
  "primary-care",
  ...articles.map((a) => `learn/${a.slug}`),
];
routes.push(
  "compare-versions",
  "v3/saved",
  ...routes
    .filter(
      (path) =>
        (path === "v2" || path.startsWith("v2/")) && path !== "v2/compare",
    )
    .map((path) => "v3" + path.slice(2)),
);
const html = await readFile("dist/index.html", "utf8");
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function pageHtml(path) {
  const meta =
    path === "/compare-versions"
      ? {
          title: "Compare versions",
          description: "Review the Panacea V2 and V3 journeys side by side.",
        }
      : path.startsWith("/v3")
        ? v3Metadata(path)
        : path === "/v2/membership"
          ? metadataForPath("/membership")
          : path.startsWith("/v2")
            ? {
                title:
                  path === "/v2"
                    ? "More life. More you."
                    : v2GroupTitles[path] ||
                      "Healthy living, thoughtfully considered",
                description:
                  "Education, personal health context, care discovery, and everyday healthy living resources. Explore Panacea V2.",
              }
            : metadataForPath(path);
  return html
    .replace(
      /<title>.*?<\/title>/s,
      `<title>${escape(meta.title)} — ${BRAND}</title>`,
    )
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*("\s*\/>)/s,
      `$1${escape(meta.description)}$2`,
    );
}
await writeFile("dist/index.html", pageHtml("/"));
for (const route of routes) {
  await mkdir(`dist/${route}`, { recursive: true });
  await writeFile(`dist/${route}/index.html`, pageHtml(`/${route}`));
}
await writeFile("dist/404.html", pageHtml("/missing"));
await writeFile("dist/.nojekyll", "");
console.log(
  `Created ${routes.length} static route entry points and a not-found fallback.`,
);
