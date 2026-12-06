import { readFile, writeFile, mkdir } from "node:fs/promises";
import { metadataForPath } from "../src/metadata.ts";
import { BRAND } from "../src/config.ts";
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
const escape = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function pageHtml(path) {
  const meta = metadataForPath(path);
  return html.replace(/<title>.*?<\/title>/s, `<title>${escape(meta.title)} — ${BRAND}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*("\s*\/>)/s, `$1${escape(meta.description)}$2`);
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
