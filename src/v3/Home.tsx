import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { asset } from "../config";
import { annualPrice } from "../MembershipCheckout";
import {
  dates,
  displayDate,
  initialProfile,
  measures,
  providerRecords,
} from "../v2/model";
import { MarkerGrid } from "./Markers";
import { Prevention } from "./Prevention";
import { PreviewSharing } from "./Sharing";
import "./home.css";

const practice = providerRecords.find(
  (record) => record.id === "lake-primary",
)!;
const ldl = measures.find((measure) => measure.id === "ldl")!;
const reportDate = dates.at(-1)!;
const example =
  "/v3/my-health/blood-tests?date=" +
  reportDate +
  "&metric=ldl&from=home#ldl-trend";

function Opening() {
  return (
    <section className="v3-hero" aria-labelledby="v3-promise">
      <div className="v3-photo">
        <img
          src={import.meta.env.BASE_URL + "images/membership.webp"}
          width="1983"
          height="793"
          alt="A swimmer reaches forward through open water in the early light"
          fetchPriority="high"
        />
      </div>
      <div className="v3-intro">
        <span className="v3-preview-label">Membership preview</span>
        <h1 id="v3-promise">
          More life.{" "}
          <span>
            More <em>you.</em>
          </span>
        </h1>
        <p>
          <strong>One membership.</strong> Track your health with comprehensive
          lab testing and access to our private network of{" "}
          <span>direct primary care doctors.</span>
        </p>
        <Link id="explore-membership" to="/v3/membership" className="v3-pill">
          Become a member
        </Link>
      </div>
      <dl className="v3-facts">
        <div>
          <dt>Whole Body</dt>
          <dd>Tested 2x per year</dd>
        </div>
        <div>
          <dt>Direct Primary Care</dt>
          <dd>Year-round access</dd>
        </div>
        <div>
          <dt>${annualPrice}</dt>
          <dd>Per year</dd>
        </div>
      </dl>
    </section>
  );
}

function Testing() {
  return (
    <section className="v3-tests" aria-labelledby="what-we-test">
      <div className="v3-heading">
        <h2 id="what-we-test" tabIndex={-1}>
          Two blood panels. <em>Six areas of health.</em>
        </h2>
        <p>
          Your first panel gives you a baseline. Your next one shows what’s
          changed and what may be worth discussing with a doctor.
        </p>
        <Link to={example} className="v3-example" id="ldl-example">
          See how a change in LDL looks{" "}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <MarkerGrid />
    </section>
  );
}

function PracticeExcerpt() {
  return (
    <div className="v3-paper v3-practice">
      <svg
        viewBox="0 0 280 84"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="280" height="84" fill="#e6ebdd" />
        <path fill="#ccddc7" d="M78 0h58l-7 21-40 6zM207 37l74 23v24h-90z" />
        <g stroke="#fffef8" strokeWidth="4" fill="none">
          <path d="M78 36l202-29M62 65l106-14q24-5 36-24T238-2M107 85l-12-89M148 85L137 0M184 85L166-4M224 85L209-4M258 85l-15-89M109 84l48-29 123-13" />
          <path
            strokeWidth="7"
            d="M75 88C80 30 53 29 60-4M42 18Q140-6 180 28T280 68"
          />
        </g>
        <path fill="#a9cbca" d="M0 0h50l-3 21 12 11-6 5 6 17-2 12 9 18H0z" />
        <path
          fill="currentColor"
          d="M140 62c-4-7-17-18-17-30a17 17 0 0134 0c0 12-13 23-17 30Z"
        />
        <circle cx="140" cy="32" r="6" fill="#fffef9" />
      </svg>
      <div>
        <strong>{practice.name}</strong>
        <span>
          {practice.place}, VT · {practice.format}
        </span>
        <p>Reviews outside test results</p>
      </div>
    </div>
  );
}

function ReportExcerpt() {
  return (
    <div className="v3-paper v3-sample">
      <span>
        To <strong>{practice.name}</strong>
      </span>
      <div>
        <strong>{initialProfile.name}’s blood panel</strong>
        <span>{displayDate(reportDate)} · Sample</span>
      </div>
      <span>
        {ldl.name} · {ldl.unit}
      </span>
      <div className="v3-values">
        {dates.slice(-2).map((date) => (
          <div key={date}>
            <b>{ldl.values[dates.indexOf(date)]}</b>
            <span>{displayDate(date).split(",")[0]}</span>
          </div>
        ))}
        <svg viewBox="0 0 120 30" aria-hidden="true">
          <path d="M5 6L115 24" stroke="currentColor" strokeWidth="2" />
          <circle cx="5" cy="6" r="4" fill="currentColor" />
          <circle cx="115" cy="24" r="4" fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

function Care() {
  return (
    <section className="v3-care" aria-labelledby="find-a-doctor">
      <div className="v3-heading">
        <h2 id="find-a-doctor" tabIndex={-1}>
          Bring your results to <em>a doctor you choose.</em>
        </h2>
        <p>
          Explore Panacea’s private direct primary care network. Choose a
          practice and decide which results you’d like to share.
        </p>
      </div>
      <ol className="v3-steps">
        <li>
          <span aria-hidden="true">01</span>
          <h3>Find a doctor.</h3>
          <p>Compare practices near you and see what each one offers.</p>
          <PracticeExcerpt />
        </li>
        <li>
          <span aria-hidden="true">02</span>
          <h3>Choose what to share.</h3>
          <p>Pick a report and check exactly what your doctor would see.</p>
          <ReportExcerpt />
        </li>
        <li>
          <span aria-hidden="true">03</span>
          <h3>Talk it through.</h3>
          <p>Bring a question about what changed and what to follow up on.</p>
          <figure>
            <img
              src={asset("conversation")}
              loading="lazy"
              width="1600"
              height="1067"
              alt="Two people talking across a sunlit table"
            />
            <figcaption>
              “What does this change in my LDL mean for me?”
            </figcaption>
          </figure>
        </li>
      </ol>
      <div className="v3-actions">
        <Link
          to="/v3/find-care?type=Primary+care"
          id="primary-care-directory"
          className="v3-pill"
        >
          Find a primary care doctor
        </Link>
        <PreviewSharing className="v3-pill v3-outline" />
      </div>
      <div className="v3-disclosure">
        <p>
          With direct primary care, you pay a practice a membership fee for
          ongoing care. Panacea’s ${annualPrice} annual price covers testing and
          directory access. It doesn’t include practice fees or visits.
        </p>
        <p>
          This is a preview of a proposed network. The practices are fictional
          and sharing is simulated.
        </p>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Opening />
      <Testing />
      <Care />
      <Prevention />
    </>
  );
}
