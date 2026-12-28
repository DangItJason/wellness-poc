import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  ageAt,
  dates,
  displayDate,
  initialProfile,
  measures,
} from "../v2/model";
import "./prevention.css";

// The first reading predates this membership year. The other two are the
// same included draws featured in the testing and primary care sections.
const ldl = measures.find((m) => m.id === "ldl")!;
const readings = dates.slice(-3).map((date) => ({
  date,
  value: ldl.values[dates.indexOf(date)],
}));
const latest = readings.at(-1)!;
const age = ageAt(initialProfile.birthdate, latest.date)!;
const highest = Math.max(...readings.map((r) => r.value));
const lowest = Math.min(...readings.map((r) => r.value));
const positions = readings.map(
  ({ value }) => (100 * (highest - value)) / (highest - lowest || 1),
);
const visits = [
  {
    title: "A starting point",
    note: "Jo Ann brings a blood panel from her previous practice. Her new doctor asks which part of her week she’d most like to keep at 80. “Saturday hikes with my sister.”",
  },
  {
    title: "Six months in",
    note: "Her doctor opens with a familiar question. “How’s that last climb?” They compare her first Panacea panel with December’s results and talk about her new morning walks.",
  },
  {
    title: "A year together",
    note: `Jo Ann’s LDL is down ${readings[0].value - latest.value} ${ldl.unit} in a year. She and her doctor review her blood pressure and family history, then decide when to check again.`,
  },
];

export function Prevention() {
  const { search, hash, state } = useLocation();
  const navigate = useNavigate();
  const selected = readings.find((r) => r.date === state?.visitDate) ?? latest;
  const visit = visits[readings.indexOf(selected)];

  // Keep the selected visit with this page, including after a trip to the
  // report. Exploring points shouldn't add three stops to the Back button.
  function choose(visitDate: string) {
    navigate(
      { search, hash },
      {
        state: { ...state, visitDate },
        replace: true,
        preventScrollReset: true,
      },
    );
  }

  return (
    <section className="v3-year" aria-labelledby="prevention">
      <div className="v3-ridge">
        <img
          src={import.meta.env.BASE_URL + "images/ridgeline.webp"}
          alt="A hiker pauses on a sunlit ridge above a Vermont lake"
          width="1774"
          height="887"
          loading="lazy"
        />
      </div>
      <div className="v3-year-inner">
        <div className="v3-year-intro">
          <span>Prevention over time</span>
          <h2 id="prevention" tabIndex={-1}>
            Still hiking <em>at 80.</em>
          </h2>
          <p>
            Jo Ann is {age}. She wants at least {80 - age} more summers on this
            trail. High cholesterol often has no symptoms, so she and her direct
            primary care doctor track her LDL together.
          </p>
        </div>

        <div className="v3-year-story">
          <div>
            <div className="v3-year-key">
              <strong>
                {ldl.name} · {ldl.unit}
              </strong>
              <span>Fictional example</span>
            </div>
            <p className="v3-year-hint">
              Select a date to follow Jo Ann’s care.
            </p>
            <div
              className="v3-readings"
              role="group"
              aria-label="Choose a result to read about Jo Ann’s visit"
            >
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polyline
                  points={positions.map((y, i) => `${i * 50},${y}`).join(" ")}
                  vectorEffect="non-scaling-stroke"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              {readings.map(({ date, value }, i) => (
                <button
                  key={date}
                  type="button"
                  aria-pressed={date === selected.date}
                  aria-controls="visit-note"
                  onClick={() => choose(date)}
                >
                  <span style={{ top: positions[i] + "%" }}>
                    <b>
                      {value}
                      <span className="sr-only"> {ldl.unit}</span>
                    </b>
                    <i aria-hidden="true" />
                    <time dateTime={date}>{displayDate(date)}</time>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="v3-visit">
            <div id="visit-note" aria-live="polite" aria-atomic="true">
              <h3>{visit.title}</h3>
              <p>{visit.note}</p>
            </div>
            <Link
              id="visit-report"
              to={`/v3/my-health/blood-tests?date=${selected.date}&metric=ldl&from=prevention#ldl-trend`}
            >
              View blood panel <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
