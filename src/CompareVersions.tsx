import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Columns2, Expand, RotateCcw } from "lucide-react";
import { clearReviewData } from "./review";
import "./comparison.css";

const versions = ["v2", "v3"] as const;
type Version = (typeof versions)[number];
const destinations = {
  Home: "",
  Membership: "membership/",
  Results: "my-health/",
  "Find care": "find-care/",
};

function Pane({
  version,
  path,
  split,
  visible,
}: {
  version: Version;
  path: string;
  split: boolean;
  visible: boolean;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = viewport.current!;
    // Keep both desktop headers intact at laptop widths. The unscaled
    // viewport grows to fill the available height, so each site scrolls itself.
    const fit = () => {
      const width = element.clientWidth;
      const scale = split && width ? Math.min(1, width / 1056) : 1;
      element.style.setProperty("--scale", String(scale));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [split]);

  return (
    <div className="review-viewport" ref={viewport} inert={!visible}>
      <iframe
        data-review-pane={version}
        title={"Panacea " + version.toUpperCase()}
        src={import.meta.env.BASE_URL + version + "/" + path + "?kit=coast"}
      />
    </div>
  );
}

export function CompareVersions() {
  const [jump, setJump] = useState({ path: "", id: 0 });
  const [expanded, setExpanded] = useState<Version | null>(null);
  const [active, setActive] = useState<Version>("v2");
  const [compact, setCompact] = useState(() => window.innerWidth < 900);
  const [message, setMessage] = useState("");
  useEffect(() => {
    document.title = "Compare versions — Panacea";
    const resize = () => setCompact(window.innerWidth < 900);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const single = compact ? active : expanded;

  function start(path: string, announcement: string) {
    // A new frame is necessary even for a repeated jump to the same origin
    // page because a reviewer may have navigated since the last jump.
    setJump((previous) => ({ path, id: previous.id + 1 }));
    setMessage(announcement);
  }

  function reset() {
    clearReviewData();
    setActive("v2");
    setExpanded(null);
    start("", "Comparison reset. Both versions are on the homepage.");
  }

  return (
    <main className="review" data-compact={compact} data-single={!!single}>
      <header className="review-bar">
        <h1>
          <Columns2 size={19} aria-hidden="true" />
          Compare versions
        </h1>
        {compact && (
          <div
            role="group"
            aria-label="Visible version"
            className="review-toggle"
          >
            {versions.map((version) => (
              <button
                key={version}
                aria-pressed={active === version}
                onClick={() => setActive(version)}
              >
                {version.toUpperCase()}
              </button>
            ))}
          </div>
        )}
        <div
          className="review-jumps"
          role="group"
          aria-label="Open in both versions"
        >
          <span>{compact ? "Both" : "Open in both"}</span>
          {Object.entries(destinations).map(([label, path]) => (
            <button
              key={label}
              onClick={() => start(path, label + " opened in both versions.")}
            >
              {label}
            </button>
          ))}
        </div>
        <button className="review-reset" onClick={reset}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset
        </button>
        <span className="sr-only" role="status">
          {message}
        </span>
      </header>
      {!compact && (
        <div className="review-labels">
          {versions.map((version) => {
            const label = version.toUpperCase();
            return (
              <div key={version} hidden={!!single && single !== version}>
                <h2>{label}</h2>
                <button
                  onClick={() => {
                    setActive(version);
                    setExpanded(single ? null : version);
                  }}
                  aria-label={
                    single
                      ? "Back to side by side"
                      : "Open " + label + " full width"
                  }
                >
                  {single ? (
                    <Columns2 size={14} aria-hidden="true" />
                  ) : (
                    <Expand size={14} aria-hidden="true" />
                  )}
                  {single ? "Side by side" : "Full width"}
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="review-panes">
        {versions.map((version) => (
          <Pane
            key={version + jump.id}
            version={version}
            path={jump.path}
            split={!single}
            visible={!single || single === version}
          />
        ))}
      </div>
    </main>
  );
}
