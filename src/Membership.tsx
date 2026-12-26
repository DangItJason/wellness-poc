import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Plus,
  X,
  ArrowUpRight,
  ChevronDown,
  Droplets,
  HeartPulse,
  ScanLine,
  Stethoscope,
} from "lucide-react";
import { blood, dexa, vo2 } from "./data/results";
import { measures } from "./v2/model";
import { labGroups } from "./membership-panels";
import "./membership.css";

const annualPrice = 900;
const benefits = [
  {
    icon: Droplets,
    label: "Blood work",
    frequency: "2 comprehensive panels",
    detail: "Track your cholesterol, blood sugar and iron stores over time.",
    path: "/my-health/blood-tests",
  },
  {
    icon: HeartPulse,
    label: "VO₂ max",
    frequency: "2 fitness tests",
    detail: "See if your training is improving your aerobic fitness.",
    path: "/my-health/vo2-max",
  },
  {
    icon: ScanLine,
    label: "DEXA",
    frequency: "2 body composition scans",
    detail: "Check whether you’re losing fat while keeping lean mass.",
    path: "/my-health/dexa",
  },
  {
    icon: Stethoscope,
    label: "Care directory",
    frequency: "Year-round access",
    detail: "Find a direct primary care doctor to review your results.",
    path: "/find-care",
  },
];

function SampleComparison({ v2 }: { v2: boolean }) {
  const reports = v2 ? measures : [...blood, vo2, ...dexa];
  const rows = [
    ["ldl", "LDL cholesterol"],
    ["vo2", v2 ? "VO₂peak" : "VO₂ max"],
    [v2 ? "fat" : "body-fat", "Body fat"],
    ["lean", "Lean mass"],
  ];
  return (
    <table className="mem-compare">
      <caption className="sr-only">Sample results</caption>
      <thead>
        <tr>
          <th scope="col">Biomarker</th>
          <th scope="col">Round 1</th>
          <th scope="col">Round 2</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([id, label]) => {
          const metric = reports.find((item) => item.id === id);
          if (!metric) return null;
          return (
            <tr key={id}>
              <th scope="row">
                {label}
                {metric.unit !== "%" && <small>{metric.unit}</small>}
              </th>
              {metric.values.slice(-2).map((value, index) => (
                <td key={index}>
                  {value.toFixed(metric.precision ?? 0)}
                  {metric.unit === "%" && "%"}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Membership({ kit }: { kit?: string }) {
  const labs = useRef<HTMLDialogElement>(null);
  const comparison = useRef<HTMLDialogElement>(null);
  function destination(path: string) {
    const directory = path === "/find-care";
    if (!kit) return directory ? "/primary-care" : path;
    return (
      "/v2" + path + "?kit=" + kit + (directory ? "&type=Primary+care" : "")
    );
  }
  return (
    <div className="mem-page">
      <section className="mem-hero">
        <img
          src={import.meta.env.BASE_URL + "images/membership.webp"}
          alt=""
          fetchPriority="high"
          width="1983"
          height="793"
        />
        <div className="p-container">
          <span className="p-label mem-kicker">Panacea membership</span>
          <h1>
            We plan on <br />
            <em>swimming at 80.</em>
          </h1>
          <p>
            And we’d love some company. Panacea is for people who take their
            health seriously today because they have big plans for tomorrow.
          </p>
          <div className="mem-offer">
            <div>
              <strong>${annualPrice}</strong> / year
              <small>${annualPrice / 12} a month, billed annually</small>
            </div>
            <button
              className="p-button mem-action"
              aria-haspopup="dialog"
              onClick={() => comparison.current?.showModal()}
            >
              See sample results <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <section
        aria-label="Membership benefits"
        className="p-container mem-benefits"
      >
        {benefits.map(({ icon: Icon, label, detail, frequency, path }) => {
          const care = path === "/find-care";
          const action = care
            ? kit
              ? "Find care"
              : "Care guide"
            : "Sample report";
          return (
            <section key={path} className="mem-row" aria-label={label}>
              <Icon size={26} strokeWidth={1.45} aria-hidden="true" />
              <div className="mem-name">
                <h2>{label}</h2>
                <small>{frequency}</small>
              </div>
              <p>{detail}</p>
              {path === "/my-health/blood-tests" ? (
                <button
                  className="mem-link"
                  aria-haspopup="dialog"
                  onClick={() => labs.current?.showModal()}
                  aria-label="View panels for blood work"
                >
                  <span>View panels</span>
                  <Plus size={17} aria-hidden="true" />
                </button>
              ) : (
                <Link
                  className="mem-link"
                  to={destination(path)}
                  aria-label={care ? action : action + " for " + label}
                >
                  <span>{action}</span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              )}
            </section>
          );
        })}
        <p className="mem-disclaimer">
          Practice fees are separate. Panacea is not health insurance. Ask your
          clinician which tests are right for you.
        </p>
      </section>
      <dialog
        ref={labs}
        className="p-modal mem-modal"
        aria-labelledby="mem-lab-title"
      >
        <div className="p-modal-top">
          <h2 id="mem-lab-title">Blood work</h2>
          <button
            className="p-icon-button"
            onClick={() => labs.current?.close()}
            aria-label="Close blood panels"
          >
            <X size={20} />
          </button>
        </div>
        <p>Both rounds include the core and extended panels.</p>
        <div className="mem-list">
          {labGroups.map((group) => (
            <details key={group.name}>
              <summary>
                <span>
                  {group.name}
                  <small>{group.summary}</small>
                </span>
                <ChevronDown size={21} strokeWidth={1.5} />
              </summary>
              {group.items.map(([title, detail]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{detail}</p>
                </div>
              ))}
            </details>
          ))}
        </div>

        <Link className="mem-link" to={destination("/my-health/blood-tests")}>
          See sample lab results <ArrowUpRight size={17} />
        </Link>
      </dialog>
      <dialog
        ref={comparison}
        className="p-modal mem-modal"
        aria-labelledby="mem-results-title"
      >
        <div className="p-modal-top">
          <h2 id="mem-results-title">Sample results</h2>
          <button
            className="p-icon-button"
            onClick={() => comparison.current?.close()}
            aria-label="Close sample results"
          >
            <X size={20} />
          </button>
        </div>
        <p>Compare both rounds to see what’s changed.</p>
        <SampleComparison v2={!!kit} />
        <Link className="mem-link" to={destination("/my-health")}>
          View full results <ArrowUpRight size={17} />
        </Link>
      </dialog>
    </div>
  );
}
