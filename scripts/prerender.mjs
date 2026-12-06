import { readFile, writeFile, mkdir } from "node:fs/promises";
import { articles } from "../src/data/articles.ts";
// Explicit static entry points let GitHub Pages serve known deep links with HTTP 200.
const routes = [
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
const html = await readFile("dist/index.html", "utf8");
for (const route of routes) {
  await mkdir(`dist/${route}`, { recursive: true });
  await writeFile(`dist/${route}/index.html`, html);
}
await writeFile("dist/404.html", html);
await writeFile("dist/.nojekyll", "");
console.log(
  `Created ${routes.length} static route entry points and a not-found fallback.`,
);
