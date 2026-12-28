import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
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
import { dates, measures } from "./v2/model";
import { isReviewPane } from "./review";
import { labGroups, markerAreas } from "./membership-panels";
import { asset } from "./config";
import {
  MembershipCheckout,
  annualPrice,
  addOns,
  type Stage,
  type Test,
} from "./MembershipCheckout";
import "./membership.css";
import "./v3/membership.css";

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

function MembershipHero({ onJoin, v3 }: { onJoin: () => void; v3: boolean }) {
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
        <span className="p-label mem-kicker">
          {v3 ? "Membership preview" : "Panacea membership"}
        </span>
        <h1>
          {scenes.map(({ id, title }, index) => (
            <span key={id} data-scene={id} aria-hidden={index !== current}>
              {title}
            </span>
          ))}
        </h1>
        <p>
          {v3
            ? "Compare your results twice a year and find a doctor to talk them through. Practice fees and doctor visits are separate."
            : "And we’d love some company. Panacea is for people who take their health seriously today because they have big plans for tomorrow."}
        </p>
        <div className="mem-offer">
          <div>
            <strong>${annualPrice}</strong> / year
            <small>
              {v3
                ? "Two comprehensive blood panels and year-round care directory access"
                : "Blood work + care directory"}
            </small>
          </div>
          <button
            className="p-button mem-action"
            id={v3 ? "mem-open-plan" : undefined}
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

export function BloodPanels({
  v3,
  expandAll = false,
}: {
  v3: boolean;
  expandAll?: boolean;
}) {
  const { state, search: query, hash } = useLocation();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState<string>(() =>
    v3 ? state?.marker || "" : "",
  );
  function filter(marker: string) {
    setSearch(marker);
    // Keep the filter in this history entry, never in the report URL.
    if (v3)
      navigate(
        { search: query, hash },
        {
          replace: true,
          preventScrollReset: true,
          state: { ...state, marker },
        },
      );
  }
  const normalize = (value: string) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/hba1c/g, "a1c");
  const term = normalize(search);
  const selected = v3
    ? markerAreas
        .map((area) => area.markers)
        .flat()
        .find(([name]) => normalize(name) === term)
    : undefined;
  const groups = labGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        selected
          ? item === selected[1]
          : v3
            ? // Separate adjacent markers. Joining “counts, hemoglobin” would match TSH.
              [group.name, ...item].some((text) =>
                text
                  .split(/[,·.]/)
                  .some((part) => normalize(part).includes(term)),
              )
            : normalize([group.name, ...item].join(" ")).includes(term),
      ),
    }))
    .filter((group) => group.items.length);
  return (
    <>
      {v3 && (
        <p>
          Both blood draws include the core and extended panels. Ratios and eGFR
          are calculated from results. A1c, TSH and urinalysis require a
          clinician’s request and are outside the included panels.
        </p>
      )}
      <input
        ref={input}
        type="search"
        className="mem-search"
        placeholder="Search for a marker, e.g. ApoB"
        aria-label="Search blood markers"
        value={search}
        onChange={(event) => filter(event.target.value)}
      />
      <div className="mem-list">
        {!groups.length && (
          <p role="status">
            No matching marker. Try a different name or abbreviation.
          </p>
        )}
        {groups.map((group) => (
          <details
            key={group.name + term}
            open={term || expandAll ? true : undefined}
          >
            <summary>
              <span>
                {group.name}
                <small>
                  {selected ? "Included in both blood panels" : group.summary}
                </small>
              </span>
              <ChevronDown size={21} strokeWidth={1.5} />
            </summary>
            {group.items.map(([title, detail]) => (
              <div key={title}>
                <h3>{selected ? selected[0] + " · " + title : title}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </details>
        ))}
      </div>
      {v3 && search && (
        <button
          type="button"
          className="mem-link"
          onClick={() => {
            input.current?.focus();
            filter("");
          }}
        >
          Clear search
        </button>
      )}
    </>
  );
}

export function MembershipServices({
  onSelect,
  kit,
  v3 = true,
}: {
  onSelect?: (id: Test) => void;
  kit?: string;
  v3?: boolean;
}) {
  const directory = v3
    ? "/v3/find-care?type=Primary+care"
    : kit
      ? "/v2/find-care?kit=" + kit + "&type=Primary+care"
      : "/primary-care";
  const list = (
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
          {onSelect ? (
            <button
              className="mem-link"
              id={v3 ? "mem-open-" + item.id : undefined}
              aria-haspopup="dialog"
              onClick={() => onSelect(item.id)}
              aria-label={"Find Your Marker for " + item.name}
            >
              <span>Find Your Marker</span>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ) : (
            <Link
              className="mem-link"
              to={"/v3/membership?test=" + item.id}
              aria-label={"Find Your Marker for " + item.name}
            >
              <span>Find Your Marker</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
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
          <span>
            {v3 ? "Find primary care" : kit ? "Find care" : "Care guide"}
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </section>
      <p className="mem-disclaimer">
        All prices are annual. Practice fees are separate. Panacea is not health
        insurance. Ask your clinician which tests are right for you.
      </p>
    </section>
  );
  return onSelect ? list : <div className="mem-page">{list}</div>;
}

type Choice = Test | "plan";

export function Membership({
  kit,
  v3 = false,
}: {
  kit?: string;
  v3?: boolean;
}) {
  const [choice, setChoice] = useState<Choice>();
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  // Only V3 puts the test in the URL. The report, Back and refresh can
  // return to this exact test without putting form data in history.
  const requested = params.get("test");
  const active = !v3
    ? choice
    : requested === "plan"
      ? "plan"
      : tests.find((test) => test.id === requested)?.id;
  function show(id: Choice) {
    if (!v3) return setChoice(id);
    const next = new URLSearchParams(params);
    next.set("test", id);
    setParams(next, {
      preventScrollReset: true,
      // Browser history spans both comparison panes. Never pop the
      // other pane’s most recent action when closing this dialog.
      replace: isReviewPane(),
      state: { membershipModal: !isReviewPane() },
    });
  }
  function close() {
    if (!v3) return setChoice(undefined);
    if (state?.membershipModal) return navigate(-1);
    const next = new URLSearchParams(params);
    next.delete("test");
    setParams(next, { replace: true, preventScrollReset: true });
  }
  return (
    <div className={v3 ? "mem-page mem-v3" : "mem-page"}>
      <MembershipHero v3={v3} onJoin={() => show("plan")} />
      <MembershipServices onSelect={show} v3={v3} kit={kit} />
      <Partners />
      {active && (
        <MembershipDialog
          key={active}
          choice={active}
          v3={v3}
          kit={kit}
          close={close}
        />
      )}
    </div>
  );
}

function MembershipDialog({
  choice,
  v3,
  kit,
  close,
}: {
  choice: Choice;
  v3: boolean;
  kit?: string;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { state } = useLocation();
  const test = tests.find((item) => item.id === choice) ?? tests[0];
  const firstStep = v3 ? "plan" : "details";
  const [stage, setStage] = useState<Stage>(
    choice === "plan" ? firstStep : "markers",
  );
  useLayoutEffect(() => {
    const el = dialog.current!;
    // Opening from a deep link has no trigger in this document. Give
    // the native dialog a meaningful focus target to restore on close.
    if (v3 && document.activeElement === document.body) {
      document
        .getElementById("mem-open-" + choice)
        ?.focus({ preventScroll: true });
    }
    el.showModal();
    return () => el.close();
  }, [choice, v3]);
  useEffect(() => {
    const el = dialog.current!;
    el.scrollTop = 0;
    el.querySelector("h2")?.focus({ preventScroll: true });
  }, [stage]);
  const title = {
    markers: test.name,
    plan: "Your plan",
    details: v3 ? "Sample details" : "Your plan",
    payment: "Review and pay",
    complete: "Test checkout complete",
  }[stage];
  const back =
    stage === "payment"
      ? "details"
      : stage === "details" && v3
        ? "plan"
        : stage === firstStep && choice !== "plan"
          ? "markers"
          : null;
  const report = v3
    ? `/v3/my-health/${test.id}?from=membership&date=${dates.at(-1)}`
    : (kit ? "/v2" : "") + "/my-health/" + test.id + (kit ? "?kit=" + kit : "");
  const newTab = !v3 && !isReviewPane();
  return (
    <dialog
      ref={dialog}
      className="p-modal mem-modal"
      aria-labelledby="mem-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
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
        <button className="p-icon-button" onClick={close} aria-label="Close">
          <X size={20} />
        </button>
      </div>
      {stage === "markers" ? (
        <>
          <span className="p-label">{test.category}</span>
          {(!v3 || test.id !== "blood-tests") && <p>{test.description}</p>}
          {test.id === "blood-tests" && <BloodPanels v3={v3} />}
          <h3>Sample results</h3>
          <SampleComparison v2={v3 || !!kit} test={test.id} />
          <Link
            className="mem-link"
            to={report}
            state={v3 ? { marker: state?.marker } : undefined}
            target={newTab ? "_blank" : undefined}
            rel="noopener"
          >
            View full sample report{" "}
            {newTab ? (
              <>
                <ArrowUpRight size={17} />
                <span className="sr-only"> (opens in a new tab)</span>
              </>
            ) : (
              <ArrowRight size={17} />
            )}
          </Link>
          <div className="mem-decision">
            <small>
              {"price" in test
                ? "+$" +
                  test.price +
                  " per year with the $" +
                  annualPrice +
                  " membership"
                : "Included in your $" + annualPrice + " annual membership"}
            </small>
            <button
              className="p-button mem-next"
              onClick={() => setStage(firstStep)}
            >
              {!v3
                ? test.action
                : test.id === "blood-tests"
                  ? "Build my plan with blood work"
                  : `Add ${test.name} to my plan`}
              <ArrowRight size={16} />
            </button>
          </div>
        </>
      ) : (
        <MembershipCheckout
          initial={test.id}
          v3={v3}
          stage={stage}
          change={setStage}
          close={close}
        />
      )}
    </dialog>
  );
}
