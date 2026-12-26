import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronDown,
  Droplets,
  HeartPulse,
  ScanLine,
  Stethoscope,
} from "lucide-react";
import { asset } from "./config";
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
    title: "Track changes you can’t feel.",
    detail:
      "Track your cholesterol, blood sugar and iron stores over time. See which numbers have changed so you know what to ask your doctor.",
    summary: "Both rounds include the core and extended panels.",
    path: "/my-health/blood-tests",
    link: "See sample lab results",
  },
  {
    icon: HeartPulse,
    label: "VO₂ max",
    frequency: "2 fitness tests",
    title: "Is your training paying off?",
    detail:
      "Your aerobic fitness can improve even when your pace stays the same. Compare both tests to see if your training is working for you.",
    summary:
      "VO₂ max measures how much oxygen your body can use at peak effort.",
    image: "running",
    path: "/my-health/vo2-max",
    link: "See sample fitness results",
  },
  {
    icon: ScanLine,
    label: "DEXA",
    frequency: "2 body composition scans",
    title: "See what the scale misses.",
    detail:
      "Find out if you’re losing fat while holding on to lean mass. You can see progress even when your weight stays the same.",
    summary:
      "A DEXA scan estimates fat, lean tissue and bone mineral content across your body.",
    image: "strength",
    path: "/my-health/dexa",
    link: "See sample DEXA results",
  },
  {
    icon: Stethoscope,
    label: "Care directory",
    frequency: "Year-round access",
    title: "Spend less time calling around.",
    detail:
      "Find a doctor who makes time to review your results. Compare visit lengths, check for video visits and see who’s accepting new patients before you call.",
    summary:
      "Our team handpicks direct primary care practices for this members-only directory.",
    image: "conversation",
    path: "/find-care",
    link: "Explore the directory",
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
      <caption className="p-label">Sample results</caption>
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
  const [selected, setSelected] = useState(0);
  const section = useRef<HTMLDivElement>(null);
  const benefit = benefits[selected];
  const benefitsUrl = kit
    ? "/v2" +
      benefit.path +
      "?kit=" +
      kit +
      (selected === 3 ? "&type=Primary+care" : "")
    : selected === 3
      ? "/primary-care"
      : benefit.path;
  function showBenefits() {
    section.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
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
            Blood work is <br />
            <em>just the start.</em>
          </h1>
          <p>
            Get two rounds of comprehensive blood work, VO₂ max testing and DEXA
            scans every year. Plus access to our members-only direct primary
            care directory.
          </p>
          <div className="mem-offer">
            <button
              className="p-button mem-action"
              onClick={() => {
                showBenefits();
                section.current
                  ?.querySelector<HTMLButtonElement>(
                    'button[aria-pressed="true"]',
                  )
                  ?.focus({ preventScroll: true });
              }}
            >
              See what’s included <ArrowDown size={17} />
            </button>
            <div>
              <strong>${annualPrice}</strong> / year
              <small>${annualPrice / 12} a month, billed annually</small>
            </div>
          </div>
        </div>
      </section>
      <section
        aria-label="Membership benefits"
        ref={section}
        className="mem-benefits"
      >
        <div className="mem-nav">
          <div className="p-container">
            {benefits.map(({ label, icon: Icon, frequency }, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={selected === i}
                aria-controls="benefit-detail"
                onClick={() => {
                  setSelected(i);
                  showBenefits();
                }}
              >
                <Icon size={32} strokeWidth={1.35} />
                <span>
                  {label}
                  <small>{frequency}</small>
                </span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div
          id="benefit-detail"
          className="p-container mem-detail"
          key={selected}
        >
          <div>
            <span className="p-label">What’s included</span>
            <h2 aria-live="polite">{benefit.title}</h2>
            <p className="mem-value">{benefit.detail}</p>
            <p className="mem-summary">{benefit.summary}</p>
            <Link to={benefitsUrl}>
              {!kit && selected === 3
                ? "Read the direct primary care guide"
                : benefit.link}{" "}
              <ArrowUpRight size={17} />
            </Link>
          </div>
          {benefit.image ? (
            <img className="mem-photo" src={asset(benefit.image)} alt="" />
          ) : (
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
          )}
        </div>
      </section>
      <section className="mem-year">
        <div className="p-container">
          <div>
            <span className="p-label">Two rounds a year</span>
            <h2>
              See what’s <em>changed.</em>
            </h2>
            <p>
              Your first round gives you a baseline. Compare both rounds side by
              side to see where you’ve made progress and what to focus on next.
            </p>
            <Link
              className="p-button mem-action"
              to={kit ? "/v2/my-health?kit=" + kit : "/my-health"}
            >
              See sample results <ArrowUpRight size={17} />
            </Link>
          </div>
          <SampleComparison v2={!!kit} />
        </div>
      </section>
      <p className="mem-disclaimer p-container">
        Directory access is included. You pay practice fees separately. Panacea
        is not health insurance. Ask your clinician which tests are right for
        you.
      </p>
    </div>
  );
}
