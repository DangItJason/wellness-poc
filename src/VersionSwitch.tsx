import { Link, useLocation } from "react-router-dom";
import { articles } from "./data/articles";
import { isReviewPane } from "./review";

const versions = ["V1", "V2", "V3"] as const;
type Version = (typeof versions)[number];

const assessmentPages = ["blood-tests", "dexa", "vo2-max"];
const legacyRoutes = new Set([
  "/",
  "/membership",
  "/learn",
  "/my-health",
  ...assessmentPages.map((id) => "/my-health/" + id),
  ...articles.map((article) => "/learn/" + article.slug),
]);

export function VersionSwitch() {
  const { pathname, search, hash } = useLocation();
  // Comparison panes are pinned to the versions in their column labels.
  if (isReviewPane()) return null;

  const prefix = pathname.match(/^\/(v2|v3)(?=\/|$)/)?.[0] ?? "";
  const current = prefix === "/v3" ? "V3" : prefix === "/v2" ? "V2" : "V1";
  const page = pathname.slice(prefix.length).replace(/\/$/, "") || "/";

  function destination(version: Version) {
    if (version === current) return pathname + search + hash;
    const root = version === "V1" ? "" : "/" + version.toLowerCase();
    const params = new URLSearchParams(search);
    let path = page.replace(/^\/assessments(?=\/|$)/, "/my-health");
    if (page === "/primary-care") path = "/find-care";
    if (version !== "V2") params.delete("kit");
    if (current === "V3") params.delete("from");

    // Imports and story excerpts have no matching patient in other versions.
    if (params.has("imported") || params.has("story")) {
      return root + "/my-health";
    }
    if (version === "V1") {
      if (path === "/find-care") path = "/primary-care";
      else if (!legacyRoutes.has(path)) return "/";
    }
    if (path === "/compare" || path === "/saved") return root + "/";
    return root + path + (params.size ? "?" + params.toString() : "");
  }

  return (
    <nav className="version-switch" aria-label="Website version">
      {versions.map((version) => (
        <Link
          key={version}
          aria-current={version === current ? "page" : undefined}
          to={destination(version)}
          onClick={
            version === current ? (event) => event.preventDefault() : undefined
          }
        >
          {version}
        </Link>
      ))}
    </nav>
  );
}
