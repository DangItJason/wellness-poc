import { useLayoutEffect, useRef, type MouseEvent } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useNavigationType,
  type LinkProps,
} from "react-router-dom";
import { isReviewPane } from "../review";
import { ArrowLeft } from "lucide-react";
import { measures, type Kind } from "../v2/model";

export const reportNames: Record<Kind, string> = {
  "blood-tests": "Blood work",
  dexa: "DEXA scan",
  "vo2-max": "VO₂ max test",
};

type Stop = { to: string; label: string; marker?: string };
// Only remember meaningful origins. Search and report selections stay in the
// URL, while the route back belongs to this history entry, not a global store.
function originLabel(path: string, query: URLSearchParams) {
  const report = measures.filter((m) => path === "/my-health/" + m.kind);
  if (report.length) {
    const selected = report.find((m) => m.id === query.get("metric"));
    return (
      selected?.name ||
      (query.has("imported") ? "imported sample" : report[0].name)
    );
  }
  if (path === "/learn") return "library results";
  if (path.startsWith("/learn/"))
    return path === "/learn/glossary" ? "glossary" : "guide";
  if (path.startsWith("/find-care/")) return "provider details";
  if (path === "/find-care") return "care results";
  if (path === "/resources/testing") return "testing locations";
  if (path === "/stack") return "Your Pillars of Health";
  if (path === "/saved") return "saved items";
  if (/^\/resources\/(movement|food|supplements)$/.test(path))
    return "filtered list";
}

function useTrail() {
  const { state, pathname, search } = useLocation();
  const path = pathname.slice(3).replace(/\/$/, "");
  const query = new URLSearchParams(search);
  const trail: Stop[] = state?.trail || [];
  if (
    !trail.length &&
    path.startsWith("/my-health/") &&
    query.get("from") === "membership"
  ) {
    const kind = path.split("/").at(-1) as Kind;
    if (Object.hasOwn(reportNames, kind))
      return [
        {
          to: "/membership?test=" + kind,
          label:
            kind === "blood-tests"
              ? "blood work options"
              : reportNames[kind] + " options",
          marker: state?.marker,
        },
      ];
  }
  return trail;
}

export function JourneyLink({ to, ...props }: LinkProps) {
  const { pathname, search, hash } = useLocation();
  const trail = useTrail();
  const path = pathname.slice(3).replace(/\/$/, "");
  const target = typeof to === "string" ? to : "/";
  const destination = target.split("?")[0];
  const from = originLabel(path, new URLSearchParams(search));
  const previous = trail.findIndex(
    (stop) => stop.to.split("?")[0] === destination,
  );
  // The two directory tabs share filter parameters. Switching tabs is
  // independent of the page that brought someone into the directory.
  if (
    [path, destination].every(
      (item) => item === "/find-care" || item === "/resources/testing",
    )
  )
    return <Link to={"/v3" + target} state={{ trail }} {...props} />;
  // Returning to a previous article/report should restore the selected
  // measurement or list and unwind the trail instead of forming a loop.
  if (
    previous >= 0 &&
    (!target.includes("?") || trail[previous].to === target)
  ) {
    return (
      <Link
        to={"/v3" + trail[previous].to}
        state={{ trail: trail.slice(0, previous) }}
        {...props}
      />
    );
  }
  const next =
    from &&
    path !== destination &&
    destination !== "/" &&
    destination !== "/my-health"
      ? [
          ...trail.filter((stop) => stop.to.split("?")[0] !== destination),
          { to: path + search + hash, label: from },
        ].slice(-4)
      : [];
  return <Link to={"/v3" + target} state={{ trail: next }} {...props} />;
}

export function useReportOrigin() {
  const back = useTrail().at(-1);
  return back?.to.startsWith("/my-health/") ? back : null;
}

export function ReturnLink({ omit }: { omit?: string }) {
  const trail = useTrail();
  const back = trail.at(-1);
  if (!back || back.to.split("?")[0] === omit) return null;
  return (
    <Link
      className="v3-return"
      to={"/v3" + back.to}
      state={{ trail: trail.slice(0, -1), marker: back.marker }}
    >
      <ArrowLeft size={16} aria-hidden="true" /> Back to {back.label}
    </Link>
  );
}

// Push a same-URL entry so Back dismisses a preview without changing the
// current filters, fragment, or scroll position. Explicit close inside an
// iframe must never pop a newer history entry from its sibling.
export function useDialogHistory(dialog: "markers" | "sharing") {
  const { search, hash, state } = useLocation();
  const navigate = useNavigate();
  function open(event: MouseEvent<HTMLButtonElement>) {
    // Some browsers leave a clicked button unfocused. Give the dialog a return target.
    const button = event.currentTarget;
    button.focus({ preventScroll: true });
    navigate(
      { search, hash },
      {
        preventScrollReset: true,
        state: {
          ...state,
          dialog,
          ...(dialog === "markers" && { marker: button.value }),
        },
      },
    );
  }
  function close() {
    if (!isReviewPane()) return navigate(-1);
    navigate(
      { search, hash },
      {
        replace: true,
        preventScrollReset: true,
        state: {
          ...state,
          dialog: undefined,
          ...(dialog === "markers" && { marker: "" }),
        },
      },
    );
  }
  return { active: state?.dialog === dialog, open, close };
}

// History entries, including those in the comparison, belong to this instance.
// Keep filter and dialog state updates from pulling a visitor back to an anchor.
export function RoutePosition() {
  const location = useLocation();
  const navigation = useNavigationType();
  const last = useRef<typeof location | null>(null);
  const positions = useRef(new Map<string, { y: number; focus?: string }>());
  useLayoutEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    return () => {
      history.scrollRestoration = previous;
    };
  }, []);
  useLayoutEffect(() => {
    const { pathname, hash, key } = location;
    const prior = last.current;
    last.current = location;
    const saved = navigation === "POP" && positions.current.get(key);
    const changed = prior?.pathname !== pathname;
    const target = hash && document.getElementById(hash.slice(1));
    if (saved && (changed || prior?.hash !== hash)) {
      window.scrollTo(0, saved.y);
      if (saved.focus && !document.querySelector("dialog[open]"))
        document.getElementById(saved.focus)?.focus({ preventScroll: true });
    } else if (target && (changed || prior?.hash !== hash)) {
      target.scrollIntoView();
      target.focus({ preventScroll: true });
    } else if (changed || (prior?.hash && !hash && !location.search)) {
      window.scrollTo(0, 0);
      if (prior && !document.querySelector("dialog[open]"))
        document.getElementById("p-main")?.focus({ preventScroll: true });
    }
    return () => {
      positions.current.set(key, {
        y: window.scrollY,
        focus: document.activeElement?.id,
      });
      if (positions.current.size > 80)
        positions.current.delete(positions.current.keys().next().value!);
    };
  }, [location, navigation]);
  return null;
}
