import { Link, useLocation } from "react-router-dom";
import { articles } from "./data/articles";

export function VersionSwitch() {
  const { pathname, search } = useLocation();
  const v2 = pathname === "/v2" || pathname.startsWith("/v2/");
  const bare = (v2 ? pathname.slice(3) : pathname).replace(/\/$/, "") || "/";
  const oldToNew: Record<string, string> = {
    "/primary-care": "/find-care",
    "/assessments": "/my-health",
    "/assessments/blood-tests": "/my-health/blood-tests",
    "/assessments/dexa": "/my-health/dexa",
    "/assessments/vo2-max": "/my-health/vo2-max",
  };
  const newToOld: Record<string, string> = { "/find-care": "/primary-care" };
  const equivalent = [
    "/membership",
    "/",
    "/learn",
    "/my-health",
    "/my-health/blood-tests",
    "/my-health/dexa",
    "/my-health/vo2-max",
    "/assessments",
    "/assessments/blood-tests",
    "/assessments/dexa",
    "/assessments/vo2-max",
    ...articles.map((a) => "/learn/" + a.slug),
  ];
  const legacy = newToOld[bare] || (equivalent.includes(bare) ? bare : "/");
  const params = new URLSearchParams(search);
  params.delete("kit");
  const suffix = params.size ? "?" + params.toString() : "";
  return (
    <nav className="version-switch" aria-label="Website version">
      <Link aria-current={!v2 ? "page" : undefined} to={legacy + suffix}>
        V1
      </Link>
      <Link
        aria-current={v2 ? "page" : undefined}
        to={
          "/v2" +
          ((oldToNew[bare] || bare) === "/" ? "" : oldToNew[bare] || bare) +
          search
        }
      >
        V2
      </Link>
    </nav>
  );
}
