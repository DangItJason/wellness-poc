import { useState } from "react";
import { BiomarkerGuide } from "./components/BiomarkerGuide";
import { MEMBER_PROFILE } from "./config";
import { useParams, useSearchParams, Link } from "react-router-dom";
import {
  Search,
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Info,
  BookOpen,
} from "lucide-react";
import {
  blood,
  dates,
  dateLabel,
  dexa,
  difference,
  valueLabel,
  vo2,
  type Metric,
} from "./data/results";
import { Eyebrow, Action } from "./components/ui";
import { NotFound } from "./pages-editorial";
export function HistoryChart({
  metric,
  index,
  select,
}: {
  metric: Metric;
  index: number;
  select: (i: number) => void;
}) {
  const min = Math.min(...metric.values),
    max = Math.max(...metric.values),
    pad = Math.max((max - min) * 0.6, max * 0.025, 0.1),
    lo = min - pad,
    hi = max + pad;
  const y = (v: number) => 175 - ((v - lo) / (hi - lo)) * 135;
  const xs = [65, 285, 505];
  return (
    <div className="history-chart">
      <svg
        viewBox="0 0 560 245"
        role="img"
        aria-label={`${metric.name} history in ${metric.unit}. ${dates.map((d, i) => `${dateLabel(d)}: ${valueLabel(metric, i)}`).join(". ")}`}
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#244C49" stopOpacity=".11" />
            <stop offset="100%" stopColor="#244C49" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2].map((n) => {
          const v = lo + ((hi - lo) * n) / 2;
          const yy = y(v);
          return (
            <g key={n}>
              <line
                x1="50"
                x2="535"
                y1={yy}
                y2={yy}
                stroke="#CDD6D1"
                strokeDasharray="3 5"
              />
              <text x="4" y={yy + 4} className="axis-label">
                {v.toFixed(metric.precision ?? 0)}
              </text>
            </g>
          );
        })}
        <path
          d={`M65 185 L${xs.map((x, i) => `${x} ${y(metric.values[i])}`).join(" L")} L505 185 Z`}
          fill="url(#chart-fill)"
        />
        <path
          d={`M${xs.map((x, i) => `${x} ${y(metric.values[i])}`).join(" L")}`}
          fill="none"
          stroke="#244C49"
          strokeWidth="2.5"
        />
        {metric.values.map((v, i) => (
          <g key={i}>
            <circle
              cx={xs[i]}
              cy={y(v)}
              r={index === i ? 8 : 5}
              fill={index === i ? "#244C49" : "#FFFFFC"}
              stroke="#244C49"
              strokeWidth="2"
            />
            <text
              x={xs[i]}
              y={y(v) - 18}
              textAnchor="middle"
              className="point-label"
            >
              {valueLabel(metric, i)}
            </text>
          </g>
        ))}
      </svg>
      <div className="chart-date-buttons">
        {dates.map((d, i) => (
          <button key={d} aria-pressed={index === i} onClick={() => select(i)}>
            {dateLabel(d, true)}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Results() {
  const { type } = useParams();
  const [guideMetric, setGuideMetric] = useState<Metric | null>(null);
  const [params, setParams] = useSearchParams();
  if (!["blood-tests", "vo2-max", "dexa"].includes(type || ""))
    return <NotFound />;
  const isBlood = type === "blood-tests",
    isDexa = type === "dexa";
  const metrics = isBlood ? blood : isDexa ? dexa : [vo2];
  const requested = dates.indexOf(params.get("date") || "");
  const index = requested < 0 ? 2 : requested;
  const metric =
    metrics.find((m) => m.id === params.get("metric")) || metrics[0];
  const search = params.get("search") || "";
  const visible = metrics.filter((m) =>
    `${m.name} ${m.category}`.toLowerCase().includes(search.toLowerCase()),
  );
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { preventScrollReset: true });
  }
  const name = isBlood ? "Blood tests" : isDexa ? "DEXA scan" : "VO₂ max";
  return (
    <div className="container health results-page" key={type}>
      <div className="health-topline">
        <Link to="/my-health">
          <ArrowLeft size={15} /> My Health
        </Link>
        <span className="demo-pill">
          <span /> {MEMBER_PROFILE.name}
        </span>
      </div>
      <section className="result-title">
        <div>
          <Eyebrow>
            {isBlood
              ? "Blood-test report"
              : isDexa
                ? "Body-composition report"
                : "Treadmill assessment"}
          </Eyebrow>
          <h1>{name}</h1>
        </div>
        <label className="date-selector">
          <span>
            <CalendarDays size={16} /> Report date
          </span>
          <select
            aria-label="Report date"
            value={dates[index]}
            onChange={(e) => update("date", e.target.value)}
          >
            {[...dates].reverse().map((d) => (
              <option key={d} value={d}>
                {dateLabel(d)}
              </option>
            ))}
          </select>
        </label>
      </section>
      <p className="results-explainer">
        {isBlood
          ? "Review eight blood-test measurements, also called biomarkers. Select one to see its history, or open its info button for a plain-language guide."
          : isDexa
            ? "Compare fat mass, lean soft-tissue mass, bone mineral content, and body-fat percentage across scan dates."
            : "Compare VO₂ max values in mL/kg/min across assessment dates."}
      </p>
      {isDexa && (
        <section className="composition-panel" aria-label="Body composition">
          <div className="composition-heading">
            <h2>Body-composition breakdown</h2>
            <span>{dateLabel(dates[index], true)}</span>
          </div>
          <div
            className="composition-bar"
            role="img"
            aria-label={dexa
              .slice(0, 3)
              .map((m) => `${m.name}: ${valueLabel(m, index)} kg`)
              .join(", ")}
          >
            {dexa.slice(0, 3).map((m) => (
              <span
                key={m.id}
                className={`composition-${m.id}`}
                style={{
                  width: `${(m.values[index] / dexa[3].values[index]) * 100}%`,
                }}
              />
            ))}
          </div>
          <div className="composition-values">
            {dexa.map((m) => (
              <div key={m.id}>
                <span>
                  <i className={`legend-${m.id}`} />
                  {m.name}
                </span>
                <strong>
                  {valueLabel(m, index)} <small>{m.unit}</small>
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}
      <div
        className={`result-layout ${type === "vo2-max" ? "single-metric" : ""}`}
      >
        {metrics.length > 1 && (
          <aside className="metric-sidebar">
            <div className="sidebar-heading">
              <h2>{isBlood ? "Biomarkers" : "Measurements"}</h2>
              <span>{metrics.length}</span>
            </div>
            {isBlood && (
              <label className="search metric-search">
                <Search size={16} />
                <span className="sr-only">Search biomarkers</span>
                <input
                  aria-label="Search biomarkers"
                  type="search"
                  placeholder="Search biomarkers"
                  value={search}
                  onChange={(e) => update("search", e.target.value)}
                />
              </label>
            )}
            <div
              className="metric-list"
              role="group"
              aria-label="Select measurement"
            >
              {visible.map((m) => (
                <div className="metric-row" key={m.id}>
                  <button
                    aria-pressed={m.id === metric.id}
                    className={`metric-select ${m.id === metric.id ? "selected" : ""}`}
                    onClick={() => update("metric", m.id)}
                  >
                    <span>
                      {m.name}
                      <small>{m.category}</small>
                    </span>
                    <strong>
                      {valueLabel(m, index)} <small>{m.unit}</small>
                    </strong>
                  </button>
                  {isBlood && (
                    <button
                      type="button"
                      className="metric-info"
                      aria-label={`About ${m.name}`}
                      aria-haspopup="dialog"
                      onClick={() => setGuideMetric(m)}
                    >
                      <Info size={19} aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {!visible.length && (
                <p role="status" className="no-metrics">
                  No matching biomarkers.{" "}
                  <button onClick={() => update("search", "")}>
                    Clear search
                  </button>
                </p>
              )}
            </div>
          </aside>
        )}
        <section className="metric-detail" aria-label="Selected result">
          <div className="metric-detail-top">
            <div>
              <Eyebrow>{metric.category}</Eyebrow>
              <h2>{metric.name}</h2>
            </div>
            <span className="data-tag">Selected measurement</span>
          </div>
          {isBlood && (
            <button
              type="button"
              className="marker-learn"
              aria-haspopup="dialog"
              onClick={() => setGuideMetric(metric)}
            >
              <BookOpen size={17} aria-hidden="true" /> Learn about this marker
            </button>
          )}
          <div className="selected-value" aria-live="polite">
            <strong>{valueLabel(metric, index)}</strong>
            <span>{metric.unit}</span>
          </div>
          <p className="metric-comparison" aria-live="polite">
            {difference(metric, index)}
          </p>
          <div className="chart-heading">
            <h3>Measurement history</h3>
            <span>{metric.unit}</span>
          </div>
          <HistoryChart
            metric={metric}
            index={index}
            select={(i) => update("date", dates[i])}
          />
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Measurement history table"
          >
            <table className="result-table">
              <caption className="sr-only">
                {metric.name} measurement history
              </caption>
              <thead>
                <tr>
                  <th scope="col">Report date</th>
                  <th scope="col">{metric.name}</th>
                  <th scope="col">Change</th>
                </tr>
              </thead>
              <tbody>
                {dates.map((d, i) => (
                  <tr key={d} className={index === i ? "current-row" : ""}>
                    <th scope="row">
                      {dateLabel(d, true)}
                      {index === i && (
                        <span className="sr-only"> (selected)</span>
                      )}
                    </th>
                    <td>
                      {valueLabel(metric, i)} {metric.unit}
                    </td>
                    <td>
                      {difference(metric, i).replace(
                        " from previous result",
                        "",
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      {isBlood && guideMetric && (
        <BiomarkerGuide
          key={guideMetric.id}
          metric={guideMetric}
          onClose={() => setGuideMetric(null)}
        />
      )}
      <p className="sample-notice">
        {MEMBER_PROFILE.name} is a fictional member. Results are illustrative.{" "}
        {isDexa
          ? "Lean soft-tissue mass is not pure muscle. Bone mineral content is not bone mineral density."
          : "Measurements are shown without clinical classifications."}{" "}
        Dates do not imply a recommended testing schedule.
      </p>
      <section className="result-education">
        <div>
          <Eyebrow>Related education</Eyebrow>
          <h2>
            {isBlood
              ? "Blood biomarkers and lab results"
              : isDexa
                ? "DEXA scan methods and interpretation"
                : "Aerobic fitness and exercise"}
          </h2>
        </div>
        <Action
          secondary
          to={`/learn?topic=${encodeURIComponent(isBlood ? "Biomarkers" : isDexa ? "Biomarkers" : "Fitness")}`}
        >
          Read related articles
        </Action>
      </section>
      <Link className="text-link" to={`/assessments/${type}`}>
        About this assessment <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
