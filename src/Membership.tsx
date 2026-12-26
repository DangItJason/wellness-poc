import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Droplets,
  HeartPulse,
  ScanLine,
  Stethoscope,
  X,
} from "lucide-react";
import { labGroups } from "./membership-panels";
import "./membership.css";

const annualPrice = 900;
const benefits = [
  {
    icon: Droplets,
    label: "Blood work",
    frequency: "2 comprehensive panels",
    title: "What’s in your blood work?",
    detail:
      "Both rounds include the core and extended panels. Your clinician can also request A1c, TSH and urinalysis when appropriate.",
    path: "/my-health/blood-tests",
    link: "See a sample blood report",
  },
  {
    icon: HeartPulse,
    label: "VO₂ max",
    frequency: "2 fitness tests",
    title: "How much oxygen can you use?",
    detail:
      "VO₂ max measures how much oxygen your body can use during intense exercise. It gives you a way to track aerobic fitness beyond pace or distance.",
    path: "/my-health/vo2-max",
    link: "See a sample fitness report",
  },
  {
    icon: ScanLine,
    label: "DEXA",
    frequency: "2 body composition scans",
    title: "What can the scale miss?",
    detail:
      "A whole-body DEXA scan uses low-dose X-rays to estimate fat mass, lean tissue and bone mineral content. These can change even when your weight stays the same.",
    path: "/my-health/dexa",
    link: "See a sample DEXA report",
  },
  {
    icon: Stethoscope,
    label: "Care directory",
    frequency: "Year-round access",
    title: "Who will you turn to?",
    detail:
      "Our team curates a members-only directory of independent direct primary care (DPC) practices. Compare how practices work before you decide whom to call.",
    path: "/find-care",
    link: "Preview the care directory",
  },
];
const notes = [
  [],
  [
    [
      "During the test",
      "You wear a mask that measures the air you breathe as the treadmill or bike gets progressively harder. The testing team checks whether maximal exercise is appropriate for you.",
    ],
    [
      "At the second visit",
      "Compare results in mL/kg/min using the same type of exercise when possible. That number is relative to body weight, so weight changes can affect it too.",
    ],
  ],
  [
    [
      "During the scan",
      "You lie still on a table while a scanner passes over you. The report breaks down body composition by region, including your arms, legs and trunk.",
    ],
    [
      "At the second visit",
      "Compare fat and lean tissue under similar conditions, ideally on the same scanner. Lean tissue includes water and organs as well as muscle.",
    ],
    [
      "What the scan covers",
      "A body composition scan is different from the dedicated hip and spine bone density exam used to evaluate osteoporosis.",
    ],
  ],
  [
    [
      "What to compare",
      "Look at monthly fees, what visits include, how to reach the practice between visits and whether the practice is taking new patients.",
    ],
    [
      "What you pay separately",
      "Your Panacea membership includes the directory. Each practice sets its own fees and availability. You arrange visits and any DPC membership directly with the practice.",
    ],
    [
      "Already have a doctor?",
      "Keep your current clinician. You can bring both sets of results to your next visit. Panacea is not health insurance.",
    ],
  ],
];

function Signup({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [start, setStart] = useState(1);
  const [review, setReview] = useState(false);
  const [today] = useState(() => new Date());
  const month = (offset: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth() + offset,
      1,
    ).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.body.style.overflow;
    const trigger = document.activeElement;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previous;
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="p-modal mem-dialog"
      aria-labelledby="signup-title"
      onCancel={close}
    >
      <div className="mem-head">
        <span className="p-label">
          Signup preview · {review ? "2" : "1"} of 2
        </span>
        <button
          aria-label="Close preview"
          className="p-icon-button"
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      <h2 id="signup-title" aria-live="polite">
        {review ? "Review your year" : "Choose a starting month"}
      </h2>
      <p className="p-small">
        {review
          ? "Your sample schedule for one year of membership."
          : "Choose a month to see your two testing windows. You won’t be enrolled or charged."}
      </p>
      {!review && (
        <label>
          Start membership
          <select
            value={start}
            onChange={(e) => setStart(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {month(i + 1)}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="mem-plan" aria-live="polite">
        <div>
          <span>First round</span>
          <strong>{month(start)}</strong>
        </div>
        <div>
          <span>Second round</span>
          <strong>{month(start + 6)}</strong>
        </div>
        <p>
          Both rounds include blood work, a VO₂ max test and a DEXA scan when
          appropriate for you.
        </p>
        <div>
          <span>Care directory</span>
          <strong>12 months</strong>
        </div>
        <div>
          <span>Proposed annual price</span>
          <strong>${annualPrice}</strong>
        </div>
      </div>
      {review && (
        <p className="p-small">
          Practice fees and visits are separate. This preview won’t create an
          account, book a visit or charge you.
        </p>
      )}
      <div className="p-actions">
        {review && (
          <button
            className="p-button p-secondary"
            onClick={() => setReview(false)}
          >
            Back
          </button>
        )}
        <button
          className="p-button"
          onClick={
            review
              ? close
              : () => {
                  setReview(true);
                  dialog.current?.scrollTo(0, 0);
                }
          }
        >
          {review ? "Finish preview" : "Review membership"}
          {review ? <Check size={17} /> : <ArrowRight size={17} />}
        </button>
      </div>
    </dialog>
  );
}

export function Membership({ kit }: { kit?: string }) {
  const [preview, setPreview] = useState(false);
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
  const action = (
    <button
      className="p-button mem-action"
      onClick={() => setPreview(true)}
      aria-haspopup="dialog"
    >
      Preview signup <ArrowRight size={18} />
    </button>
  );
  return (
    <div className="mem-page">
      <section className="mem-hero">
        <img
          src={import.meta.env.BASE_URL + "images/membership.webp"}
          alt=""
          fetchPriority="high"
          width="1984"
          height="792"
        />
        <div className="p-container">
          <span className="p-label mem-kicker">Panacea membership</span>
          <h1>
            Know your body.
            <br />
            <em>See what changes.</em>
          </h1>
          <p>
            Get comprehensive blood work, a VO₂ max test and a DEXA scan twice a
            year. Explore our members-only primary care directory anytime.
          </p>
          <div className="mem-offer">
            {action}
            <div>
              <strong>${annualPrice}</strong> / year{" "}
              <small>Proposed price</small>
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
                  section.current?.scrollIntoView({
                    block: "start",
                    behavior: window.matchMedia(
                      "(prefers-reduced-motion: reduce)",
                    ).matches
                      ? "instant"
                      : "smooth",
                  });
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
            <span className="p-label">Included in your membership</span>
            <h2 aria-live="polite">{benefit.title}</h2>
            <p>{benefit.detail}</p>
            <Link to={benefitsUrl}>
              {!kit && selected === 3
                ? "Read the direct primary care guide"
                : benefit.link}{" "}
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="mem-list">
            {selected === 0
              ? labGroups.map((group) => (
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
                ))
              : notes[selected].map(([title, detail]) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{detail}</p>
                  </div>
                ))}
          </div>
        </div>
      </section>
      <section className="mem-year">
        <div className="p-container">
          <div>
            <span className="p-label">Your year with Panacea</span>
            <h2>
              Two rounds.
              <br />
              <em>Six months apart.</em>
            </h2>
            <p>
              One annual payment of ${annualPrice}, equivalent to $
              {annualPrice / 12} a month.
            </p>
            {action}
          </div>
          <ol>
            <li>
              <h3>Start with a baseline</h3>
              <p>
                Complete all three assessments. See your lab results, aerobic
                fitness and body composition together in your profile.
              </p>
            </li>
            <li>
              <h3>Repeat at six months</h3>
              <p>
                Take all three assessments again. Compare results side by side
                and bring your questions to your clinician.
              </p>
            </li>
            <li>
              <h3>Find care throughout the year</h3>
              <p>
                Browse our members-only direct primary care directory anytime.
                Practice fees and visits are separate.
              </p>
            </li>
          </ol>
        </div>
      </section>
      <p className="mem-disclaimer p-container">
        This is a membership preview. Ask your clinician which tests are
        appropriate for you and when.
      </p>
      {preview && <Signup close={() => setPreview(false)} />}
    </div>
  );
}
