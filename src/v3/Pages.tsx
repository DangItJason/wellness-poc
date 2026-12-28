import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Menu,
  X,
  Upload,
} from "lucide-react";
import { asset } from "../config";
import { MembershipServices } from "../Membership";
import { annualPrice } from "../MembershipCheckout";
import { dates, displayDate, type Report } from "../v2/model";
import { reportNames, JourneyLink } from "./navigation";
import "./styles.css";

const primary = [
  ["Testing & pricing", "/membership"],
  ["Results", "/my-health"],
  ["Find care", "/find-care"],
];
const secondary = [
  ["Health Library", "/learn"],
  ["Your Pillars of Health", "/stack"],
  ["Healthy Living Resources", "/resources"],
  ["Glossary", "/learn/glossary"],
  ["Saved items", "/saved"],
];
function Links({ items }: { items: string[][] }) {
  const path = useLocation().pathname.slice(3).replace(/\/$/, "");
  return items.map(([title, route]) => (
    <Link
      key={route}
      to={"/v3" + route}
      aria-current={path === route ? "page" : undefined}
    >
      {title}
    </Link>
  ));
}

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { key } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [key]);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!panel.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <header className="v3-header">
      <div className="p-container">
        <Link className="p-wordmark" aria-label="Panacea home" to="/v3/">
          panacea
        </Link>
        <nav aria-label="Main navigation" className="v3-primary">
          <Links items={primary} />
        </nav>
        <div
          ref={panel}
          className="v3-more"
          onKeyDown={(e) => {
            if (e.key === "Escape" && open) {
              setOpen(false);
              toggle.current?.focus();
            }
          }}
        >
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="v3-menu"
            onClick={() => setOpen(!open)}
          >
            <span className="v3-wide">
              <BookOpen size={17} aria-hidden="true" /> Library & more{" "}
              <ChevronDown size={15} aria-hidden="true" />
            </span>
            <span className="v3-narrow">
              {open ? "Close" : "Menu"}{" "}
              {open ? (
                <X aria-hidden="true" size={21} />
              ) : (
                <Menu aria-hidden="true" size={21} />
              )}
            </span>
          </button>
          <nav id="v3-menu" hidden={!open} aria-label="More navigation">
            <div className="v3-narrow">
              <Links items={primary} />
            </div>
            <Links items={secondary} />
          </nav>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="v3-footer">
      <div className="p-container">
        <div>
          <Link className="p-wordmark" to="/v3/">
            panacea
          </Link>
          <p>© 2026 Panacea</p>
        </div>
        <nav aria-label="Footer navigation">
          <Links
            items={[...primary, ["Testing locations", "/resources/testing"]]}
          />
        </nav>
        <nav aria-label="Explore more">
          <Links items={secondary} />
        </nav>
      </div>
    </footer>
  );
}

export function Home() {
  return (
    <>
      <section className="v3-hero">
        <img
          src={asset("lake")}
          width="2200"
          height="1467"
          alt="An alpine lake and a wooden boathouse beneath the mountains"
          fetchPriority="high"
        />
        <div className="p-container">
          <h1>
            More life.
            <br />
            <em>More you.</em>
          </h1>
          <p>
            Panacea helps you choose health tests, understand your results and
            find care nearby.
          </p>
          <Link to="/v3/membership" className="p-button">
            Explore testing <ArrowRight size={19} aria-hidden="true" />
          </Link>
          <div className="v3-other">
            <Link to="/v3/my-health">
              Understand my results <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/v3/find-care">
              Find care <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="v3-offer">
        <div className="p-container">
          <div>
            <span className="p-label">Panacea membership</span>
            <h2>Two rounds of blood work a year.</h2>
            <p>
              Get year-round access to the care directory. Add fitness testing
              or DEXA scans if you choose.
            </p>
          </div>
          <Link to="/v3/membership" className="p-button p-secondary">
            See the ${annualPrice} plan{" "}
            <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </div>
        <MembershipServices />
      </section>
    </>
  );
}

const samples = [
  ["blood-tests", "LDL cholesterol, blood sugar and more"],
  ["dexa", "Body composition and bone density"],
  ["vo2-max", "Measured VO₂peak over time"],
] as const;

export function ResultsStart({
  name,
  reports,
  reset,
}: {
  name: string;
  reports: Report[];
  reset: () => void;
}) {
  return (
    <div className="p-container p-page v3-results-start">
      <div>
        <h1>Understand my results</h1>
        <p>Explore a fictional report or import a sample of your own.</p>
        <section>
          <h2>Explore {name}’s sample results</h2>
          {samples.map(([kind, summary]) => (
            <Link
              className="v3-row"
              to={"/v3/my-health/" + kind + "?date=" + dates.at(-1)}
              key={kind}
            >
              <span>
                {reportNames[kind]}
                <small>{summary}</small>
              </span>
              <ArrowRight aria-hidden="true" size={21} />
            </Link>
          ))}
        </section>
        <div className="v3-import">
          <Link className="p-button p-secondary" to="/v3/my-health/import">
            <Upload size={17} aria-hidden="true" />
            Import a sample report
          </Link>
          <p>Sample JSON files only. Files stay in this browser tab.</p>
        </div>
        {reports.length > 0 && (
          <section>
            <h2>Imported samples</h2>
            {reports.map((r) => (
              <Link
                key={r.type + r.date}
                className="v3-row"
                to={importedReportPath(r)}
              >
                {reportNames[r.type]} · {displayDate(r.date)}{" "}
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            ))}
          </section>
        )}
        <details className="p-data-details">
          <summary>Sample profile and data</summary>
          <p>
            Edits to this fictional profile and any sample imports stay in this
            tab.
          </p>
          <div className="p-actions">
            <Link className="p-text-link" to="/v3/my-health/profile">
              Edit sample profile
            </Link>
            <button className="p-text-link" onClick={reset}>
              Reset sample health data
            </button>
          </div>
        </details>
      </div>
      <img
        src={asset("coast")}
        alt="A low wave in the evening light"
        width="800"
        height="500"
      />
    </div>
  );
}

export function importedReportPath(report: Pick<Report, "type" | "date">) {
  return (
    "/v3/my-health/" + report.type + "?date=" + report.date + "&imported=1"
  );
}

export function Saved({ items }: { items: string[] }) {
  const care = items.filter((s) => s.startsWith("care:")).length;
  const stories = items.length - care;
  return (
    <div className="p-container p-page v3-saved">
      <h1>Saved items</h1>
      <p>Use the bookmark on a guide or a provider to keep it here.</p>
      {(
        [
          ["Health Library", "/learn", stories],
          ["Care directory", "/find-care", care],
        ] as const
      ).map(([label, to, count]) => (
        <JourneyLink
          key={to}
          className="v3-row"
          to={to + (count ? "?saved=1" : "")}
        >
          <span>
            {label}
            <small>{count ? count + " saved" : "Browse all"}</small>
          </span>
          <ArrowRight aria-hidden="true" size={18} />
        </JourneyLink>
      ))}
    </div>
  );
}
