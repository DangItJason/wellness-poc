import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Pause,
  Play,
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
import { asset } from "./config";
import {
  MembershipCheckout,
  annualPrice,
  addOns,
  type Stage,
  type Test,
} from "./MembershipCheckout";
import "./membership.css";

const tests = [
  {
    id: "blood-tests",
    icon: Droplets,
    name: "Blood work",
    quantity: "2 comprehensive panels",
    detail: "Track your cholesterol, blood sugar and iron stores over time.",
    action: "Test your Biochemical Markers",
    category: "Biochemical markers",
    description:
      "Both rounds include the core and extended panels. Additional tests require a clinician’s request.",
  },
  {
    ...addOns[0],
    icon: HeartPulse,
    detail: "See if your training is improving your aerobic fitness.",
    action: "Test your Functional Markers",
    category: "Functional markers",
    description:
      "Compare the peak oxygen uptake recorded during two exercise tests.",
  },
  {
    ...addOns[1],
    icon: ScanLine,
    detail: "Check whether you’re losing fat while keeping lean mass.",
    action: "Test your Physical Markers",
    category: "Physical markers",
    description:
      "See how your body fat percentage and lean mass change across two body composition scans.",
  },
] as const;

export function Partners() {
  return (
    <section className="mem-partners" aria-label="Panacea partners">
      <span className="p-label">Our laboratory partner</span>
      <img
        src={asset("quest")}
        alt="Quest Diagnostics"
        width="400"
        height="180"
      />
    </section>
  );
}

function SampleComparison({ v2, test }: { v2: boolean; test: Test }) {
  const reports = v2 ? measures : [...blood, vo2, ...dexa];
  const rows =
    test === "blood-tests"
      ? [
          ["ldl", "LDL cholesterol"],
          ["hdl", "HDL cholesterol"],
        ]
      : test === "vo2-max"
        ? [["vo2", v2 ? "VO₂peak" : "VO₂ max"]]
        : [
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

const scenes = [
  {
    id: "swim",
    label: "swimming",
    image: "membership.webp",
    title: (
      <>
        We plan on <br />
        <em>swimming at 80.</em>
      </>
    ),
  },
  {
    id: "ski",
    label: "skiing",
    image: "membership-ski.webp",
    title: (
      <>
        We plan on <br />
        <em>skiing at 75.</em>
      </>
    ),
  },
  {
    id: "dance",
    label: "dancing",
    image: "membership-dance.webp",
    title: (
      <>
        We plan on <br />
        <em>dancing at 90.</em>
      </>
    ),
  },
  {
    id: "chase",
    label: "chasing our grandkids",
    image: "membership-chase.webp",
    title: (
      <>
        We plan on chasing <br />
        our grandkids. <em>And winning.</em>
      </>
    ),
  },
];

const reducedMotion = "(prefers-reduced-motion: reduce)";

function MembershipHero({ onJoin }: { onJoin: () => void }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia(reducedMotion).matches,
  );

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    function handleChange() {
      if (preference.matches) setPlaying(false);
    }
    preference.addEventListener("change", handleChange);
    return () => preference.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setCurrent((current + 1) % scenes.length),
      8000,
    );
    return () => window.clearTimeout(timer);
  }, [current, playing]);

  return (
    <section className="mem-hero">
      {scenes.map(({ id, image }, index) => (
        <img
          key={id}
          data-scene={id}
          data-active={index === current}
          src={import.meta.env.BASE_URL + "images/" + image}
          alt=""
          fetchPriority={index === 0 ? "high" : "low"}
        />
      ))}
      <div className="p-container">
        <span className="p-label mem-kicker">Panacea membership</span>
        <h1>
          {scenes.map(({ id, title }, index) => (
            <span key={id} data-scene={id} aria-hidden={index !== current}>
              {title}
            </span>
          ))}
        </h1>
        <p>
          And we’d love some company. Panacea is for people who take their
          health seriously today because they have big plans for tomorrow.
        </p>
        <div className="mem-offer">
          <div>
            <strong>${annualPrice}</strong> / year
            <small>Blood work + care directory</small>
          </div>
          <button
            className="p-button mem-action"
            aria-haspopup="dialog"
            onClick={onJoin}
          >
            Build my plan <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div
        className="mem-controls"
        role="group"
        aria-label="Membership slideshow"
      >
        {scenes.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            aria-label={"Show " + label}
            aria-pressed={current === index}
            onClick={() => setCurrent(index)}
          />
        ))}
        <button
          type="button"
          aria-label={playing ? "Pause slideshow" : "Play slideshow"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? (
            <Pause size={13} fill="currentColor" />
          ) : (
            <Play size={13} fill="currentColor" />
          )}
        </button>
      </div>
    </section>
  );
}

function BloodPanels() {
  const [search, setSearch] = useState("");
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/hba1c/g, "a1c");
  const term = normalize(search);
  const groups = labGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        normalize([group.name, ...item].join(" ")).includes(term),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <>
      <input
        type="search"
        className="mem-search"
        placeholder="Search for a marker, e.g. ApoB"
        aria-label="Search blood markers"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="mem-list">
        {!groups.length && (
          <p role="status">
            No matching marker. Try a different name or abbreviation.
          </p>
        )}
        {groups.map((group) => (
          <details key={group.name + term} open={term ? true : undefined}>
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
    </>
  );
}

export function Membership({ kit }: { kit?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [test, setTest] = useState<(typeof tests)[number]>(tests[0]);
  const [stage, setStage] = useState<Stage>("markers");
  const [open, setOpen] = useState(false);
  const [fromMarker, setFromMarker] = useState(false);
  function show(choice?: (typeof tests)[number]) {
    setTest(choice ?? tests[0]);
    setFromMarker(!!choice);
    setStage(choice ? "markers" : "details");
    setOpen(true);
  }
  useEffect(() => {
    if (!open) return;
    const el = dialog.current!;
    if (!el.open) el.showModal();
    el.scrollTop = 0;
    el.querySelector("h2")?.focus({ preventScroll: true });
  }, [open, stage]);
  const close = () => dialog.current?.close();
  const title = {
    markers: test.name,
    details: "Your plan",
    payment: "Review and pay",
    complete: "Test checkout complete",
  }[stage];
  const back =
    stage === "payment"
      ? "details"
      : stage === "details" && fromMarker
        ? "markers"
        : null;
  const directory = kit
    ? "/v2/find-care?kit=" + kit + "&type=Primary+care"
    : "/primary-care";
  const report =
    (kit ? "/v2" : "") + "/my-health/" + test.id + (kit ? "?kit=" + kit : "");
  return (
    <div className="mem-page">
      <MembershipHero onJoin={() => show()} />
      <section
        className="p-container mem-benefits"
        aria-label="Membership benefits"
      >
        {tests.map((item) => (
          <section key={item.id} className="mem-row" aria-label={item.name}>
            <item.icon size={26} strokeWidth={1.45} aria-hidden="true" />
            <div className="mem-name">
              <h2>{item.name}</h2>
              <small>
                {item.quantity} ·{" "}
                {"price" in item ? "Add-on +$" + item.price : "Included"}
              </small>
            </div>
            <p>{item.detail}</p>
            <button
              className="mem-link"
              aria-haspopup="dialog"
              onClick={() => show(item)}
              aria-label={"Find Your Marker for " + item.name}
            >
              <span>Find Your Marker</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </section>
        ))}
        <section className="mem-row" aria-label="Care directory">
          <Stethoscope size={26} strokeWidth={1.45} aria-hidden="true" />
          <div className="mem-name">
            <h2>Care directory</h2>
            <small>Year-round access · Included</small>
          </div>
          <p>Find a direct primary care doctor to review your results.</p>
          <Link className="mem-link" to={directory}>
            <span>{kit ? "Find care" : "Care guide"}</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </section>
        <p className="mem-disclaimer">
          All prices are annual. Practice fees are separate. Panacea is not
          health insurance. Ask your clinician which tests are right for you.
        </p>
      </section>
      <Partners />
      <dialog
        ref={dialog}
        className="p-modal mem-modal"
        aria-labelledby="mem-title"
        onClose={() => setOpen(false)}
      >
        {open && (
          <>
            <div className="p-modal-top">
              {back && (
                <button
                  className="p-icon-button"
                  onClick={() => setStage(back)}
                  aria-label="Back"
                >
                  <ArrowLeft size={20} />
                </button>
              )}
              <h2 id="mem-title" tabIndex={-1}>
                {title}
              </h2>
              <button
                className="p-icon-button"
                onClick={close}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            {stage === "markers" ? (
              <>
                <span className="p-label">{test.category}</span>
                <p>{test.description}</p>
                {test.id === "blood-tests" && <BloodPanels />}
                <h3>Sample results</h3>
                <SampleComparison v2={!!kit} test={test.id} />
                <Link
                  className="mem-link"
                  to={report}
                  target="_blank"
                  rel="noopener"
                >
                  View full sample report <ArrowUpRight size={17} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </Link>
                <div className="mem-decision">
                  <small>
                    {"price" in test
                      ? "+$" +
                        test.price +
                        " per year with the $" +
                        annualPrice +
                        " membership"
                      : "Included in your $" +
                        annualPrice +
                        " annual membership"}
                  </small>
                  <button
                    className="p-button mem-next"
                    onClick={() => setStage("details")}
                  >
                    {test.action}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <MembershipCheckout
                initial={test.id}
                stage={stage}
                change={setStage}
                close={close}
              />
            )}
          </>
        )}
      </dialog>
    </div>
  );
}
