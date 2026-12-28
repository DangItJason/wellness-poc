import { articles } from "../data/articles.ts";
import { foods, providerRecords, supplements } from "../v2/model.ts";
import { movementResources } from "../v2/movement.ts";

const titles: Record<string, string> = {
  "": "More life. More you.",
  "/membership": "Testing & pricing",
  "/my-health": "Understand my results",
  "/my-health/import": "Import a sample report",
  "/my-health/profile": "Sample profile",
  "/my-health/blood-tests": "Sample blood test results",
  "/my-health/dexa": "Sample DEXA results",
  "/my-health/vo2-max": "Sample VO₂ max test results",
  "/find-care": "Find care",
  "/learn": "Health Library",
  "/learn/glossary": "Glossary",
  "/learn/ldl-cholesterol": "LDL cholesterol: one part of the picture",
  "/learn/a1c-and-glucose":
    "HbA1c and fasting glucose answer different questions",
  "/learn/vo2-peak": "What a measured VO₂peak can tell you",
  "/stack": "Your Pillars of Health",
  "/saved": "Saved items",
  "/resources": "Healthy Living Resources",
  "/resources/testing": "Testing locations",
  "/resources/food": "Food near Burlington",
  "/resources/supplements": "Supplement guides",
  "/resources/movement": "Movement and recovery",
};
for (const [path, list] of [
  ["/find-care/", providerRecords],
  ["/resources/food/", foods],
  ["/resources/movement/", movementResources],
  ["/resources/supplements/", supplements],
] as const)
  for (const item of list) titles[path + item.id] = item.name;

export function v3Metadata(pathname: string) {
  const path = pathname.replace(/\/$/, "").slice(3);
  const article = articles.find((a) => path === "/learn/" + a.slug);
  const title = article?.title || titles[path] || "Page not found";
  const description =
    article?.excerpt ||
    article?.deck ||
    (path === ""
      ? "Preview Panacea’s $400 annual membership with two blood panels, year-round directory access and a fictional example of sharing results with a doctor."
      : path === "/membership"
        ? "Compare the annual blood testing membership with optional VO₂ max tests and DEXA scans."
        : path.startsWith("/my-health")
          ? "Explore fictional blood, DEXA and fitness results or import a supported sample JSON report."
          : path.startsWith("/find-care") || path === "/resources/testing"
            ? "Explore sample care practices and testing locations around Burlington, Vermont."
            : "Panacea helps you choose health tests, understand your results and find care nearby.");
  return { title, description };
}
