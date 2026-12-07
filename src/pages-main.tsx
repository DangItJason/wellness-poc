import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Activity, MoveUpRight } from "lucide-react";
import { BRAND, MEMBER_PROFILE } from "./config";
import { articles } from "./data/articles";
import { services, blood, vo2, dexa, dates, valueLabel } from "./data/results";
import { Action, Eyebrow, Photo, Story, Sparkline } from "./components/ui";
import { NotFound, type ReadingProps } from "./pages-editorial";
export function Home({ saved, toggle }: ReadingProps) {
  return (
    <>
      <section className="home-hero container">
        <div className="home-hero-copy">
          <Eyebrow>Biomarkers · Fitness · Body composition</Eyebrow>
          <h1>
            Know your
            <br />
            <span className="serif-italic">health data.</span>
          </h1>
          <p>
            {BRAND} helps you understand blood biomarkers, cardiorespiratory
            fitness, and body composition.
          </p>
          <p className="hero-description">
            Learn what cholesterol and glucose tests measure, how VO₂ max
            describes aerobic capacity, and what a DEXA scan reports.
          </p>
          <Action to="/learn">Read health guides</Action>
          <div className="hero-footnote">
            <span className="small-cross">✳</span>
            <span>Free to read. No membership needed.</span>
          </div>
        </div>
        <div className="hero-photo">
          <Photo
            name="walking"
            alt="Two hikers following a mountain trail surrounded by green hills"
            eager
          />
          <div className="hero-image-caption">
            <span>
              Physical activity
              <br />
              in everyday life.
            </span>
            <span>Movement & fitness</span>
          </div>
        </div>
      </section>
      <div className="principle-strip container">
        <span>Blood biomarkers.</span>
        <span>VO₂ max.</span>
        <span>DEXA scan.</span>
      </div>
      <section className="container home-journal">
        <div className="section-heading">
          <div>
            <Eyebrow>The journal</Eyebrow>
            <h2>
              Exercise, nutrition,
              <br />
              and recovery.
            </h2>
          </div>
          <Action secondary to="/learn">
            Browse articles
          </Action>
        </div>
        <p className="section-introduction">
          Articles on strength training, sleep, nutrition, and laboratory
          results, with sources linked throughout.
        </p>
        <div className="home-stories">
          {articles.slice(0, 3).map((a) => (
            <Story key={a.id} article={a} saved={saved} toggle={toggle} />
          ))}
        </div>
      </section>
      <section className="assessment-intro">
        <div className="container">
          <div className="section-heading">
            <div>
              <Eyebrow>Assessment guides</Eyebrow>
              <h2>
                Three assessments.
                <br />
                <span className="serif-italic">Different measures.</span>
              </h2>
            </div>
            <p>
              Compare the methods and limitations of blood tests, VO₂ max
              testing, and a DEXA scan. Each guide explains the measurements and
              links to an example report.
            </p>
          </div>
          <ServiceRows />
        </div>
      </section>
      <section className="container sample-intro">
        <div>
          <Eyebrow>Meet {MEMBER_PROFILE.name}</Eyebrow>
          <h2>
            Results
            <br />
            over time.
          </h2>
          <p>
            Review Jane’s blood biomarkers, VO₂ max, and DEXA scan results
            across three dates. Compare measurements, units, and changes from
            the previous result.
          </p>
          <Action to="/my-health">View Jane’s profile</Action>
        </div>
        <div className="sample-preview">
          <div className="preview-heading">
            <span>
              <Activity size={18} /> {MEMBER_PROFILE.name}’s health history
            </span>
            <span>Member profile</span>
          </div>
          <div className="preview-metric">
            <span>VO₂ max</span>
            <p>
              {valueLabel(vo2, 2)} <small>{vo2.unit}</small>
            </p>
            <Sparkline
              values={vo2.values}
              label={`${MEMBER_PROFILE.name} — ${vo2.name} history: ${vo2.values.join(", ")} ${vo2.unit}`}
            />
            <div className="preview-dates">
              <span>Dec 2025</span>
              <span>Jun 2026</span>
              <span>Dec 2026</span>
            </div>
          </div>
          <div className="preview-footer">
            <span>Sample values, not health targets.</span>
            <MoveUpRight size={18} />
          </div>
        </div>
      </section>
      <section
        className="container company-story"
        aria-labelledby="company-heading"
      >
        <Eyebrow>The {BRAND} approach</Eyebrow>
        <h2 id="company-heading">Methods. Trends. Limitations.</h2>
        <div className="company-columns">
          <p>
            An HbA1c result, a VO₂ max value, and a body-fat percentage measure
            different things. Our guides define each measurement, explain the
            test method, and identify where professional interpretation is
            needed.
          </p>
          <p>
            Blood biomarker guides link directly to NIH resources. Reports
            display measurement units, dates, and numerical changes; the
            accompanying guides explain why a change does not automatically
            establish a health outcome.
          </p>
        </div>
      </section>
      <section className="care-band container">
        <Photo
          name="conversation"
          alt="Two adults talking at a table in a bright room"
        />
        <div>
          <Eyebrow>Membership</Eyebrow>
          <h2>
            Metabolic health.
            <br />
            Fitness. Recovery.
          </h2>
          <p>
            Our membership approach centers on a direct primary care (DPC)-style
            directory. Understand how practice memberships work and what to
            compare: fees, included services, and access to care.
          </p>
          <Action secondary to="/primary-care">
            Become a Member
          </Action>
        </div>
      </section>
    </>
  );
}
export function ServiceRows() {
  return (
    <div className="service-rows">
      {services.map((s) => (
        <Link key={s.id} className="service-row" to={`/assessments/${s.id}`}>
          <span className="service-number">{s.number}</span>
          <h3>{s.name}</h3>
          <p>{s.description}</p>
          <span className="round-arrow">
            <ArrowUpRight size={23} />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function Assessments() {
  return (
    <div className="container">
      <section className="page-intro">
        <Eyebrow>Assessments</Eyebrow>
        <h1>
          Blood, fitness,
          <br />
          <span className="serif-italic">and body composition.</span>
        </h1>
        <p>
          Read guides to blood biomarkers, cardiorespiratory fitness—the body’s
          capacity for aerobic exercise—and DEXA body-composition measurements.
          Explore test methods, units, and report history.
        </p>
      </section>
      <div className="assessment-cards">
        {services.map((s) => (
          <article className="assessment-card" key={s.id}>
            <Link to={`/assessments/${s.id}`}>
              <Photo name={s.image} alt={s.alt} />
            </Link>
            <div>
              <Eyebrow>
                {s.number} / {s.eyebrow}
              </Eyebrow>
              <h2>{s.name}</h2>
              <p>{s.description}</p>
              <div className="assessment-actions">
                <Action secondary to={`/assessments/${s.id}`}>
                  Read assessment guide
                </Action>
                <Link to={`/my-health/${s.id}`}>View Jane’s results</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
export function Assessment() {
  const { type } = useParams();
  const s = services.find((s) => s.id === type);
  if (!s) return <NotFound />;
  return (
    <>
      <section className="container service-hero">
        <div>
          <Link className="back-link" to="/assessments">
            Assessments <span>/ {s.name}</span>
          </Link>
          <Eyebrow>{s.eyebrow}</Eyebrow>
          <h1>
            {s.name}
            <span className="ochre-dot">.</span>
          </h1>
          <p>{s.detail}</p>
          <Action to={`/my-health/${s.id}`}>View Jane’s results</Action>
          <span className="service-note">
            Explore an illustrative report. No account needed.
          </span>
        </div>
        <Photo name={s.image} alt={s.alt} eager />
      </section>
      <section className="container service-overview">
        <div>
          <Eyebrow>The assessment</Eyebrow>
          <h2>
            Measurement methods.
            <br />
            Report details.
          </h2>
        </div>
        <div className="service-facts">
          <div>
            <span>01</span>
            <h3>Measurements</h3>
            <p>
              {s.id === "blood-tests"
                ? "Eight blood biomarkers: total, LDL, and HDL cholesterol; triglycerides; HbA1c; fasting glucose; high-sensitivity CRP; and hemoglobin."
                : s.id === "vo2-max"
                  ? "Maximum oxygen use during intense exercise, expressed here as milliliters of oxygen per kilogram of body weight per minute (mL/kg/min)."
                  : "Body composition: fat mass, lean soft tissue, and bone mineral content."}
            </p>
          </div>
          <div>
            <span>02</span>
            <h3>Report features</h3>
            <p>
              {s.id === "blood-tests"
                ? "Search by biomarker or category. Open each marker’s guide for definitions, interpretation context, and sources."
                : s.id === "vo2-max"
                  ? "VO₂ max values in mL/kg/min, with a chart and a table comparing three report dates."
                  : "Fat mass, lean soft-tissue mass, bone mineral content, total measured mass, and body-fat percentage across three dates."}
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>Result trends</h3>
            <p>
              Select a report date to compare values and changes from the
              previous measurement. Jane’s fictional results are not clinical
              targets or a recommended testing schedule.
            </p>
          </div>
        </div>
      </section>
      <section className="container assessment-context">
        <h2>Clinical interpretation and limitations</h2>
        <p>{s.limits}</p>
        <p>
          Read the source: <a href={s.source.href}>{s.source.label}</a>.
        </p>
        {s.id === "vo2-max" && (
          <p>
            Definition:{" "}
            <a href="https://med.virginia.edu/research/core/exercise-physiology-core-laboratory/fitness-assessment-for-community-members/vo2-max-testing">
              University of Virginia — VO₂ max
            </a>
            .
          </p>
        )}
        {s.id === "dexa" && (
          <p>
            For the distinctions between tissues and scan types, read our{" "}
            <Link to="/learn/numeri-narrant">DEXA scan report guide</Link>, with
            sources from professional organizations.
          </p>
        )}
      </section>
      <section className="container related-topic">
        <Eyebrow>Related education</Eyebrow>
        <h2>Read about the assessment.</h2>
        <Action secondary to={`/learn?topic=${encodeURIComponent(s.topic)}`}>
          Explore {s.topic.toLowerCase()} education
        </Action>
      </section>
    </>
  );
}
export function PrimaryCare() {
  return (
    <>
      <section className="container service-hero primary-hero">
        <div>
          <Eyebrow>Membership · DPC-style directory</Eyebrow>
          <h1>
            Metabolic health.
            <br />
            Fitness. Recovery<span className="ochre-dot">.</span>
          </h1>
          <p>
            Our membership approach centers on a direct primary care (DPC)-style
            directory: understanding independent practices and their membership
            models. Start with how care is delivered, what a practice includes,
            and how its fees work.
          </p>
          <Action secondary to="/learn">
            Read health guides
          </Action>
        </div>
        <Photo
          name="conversation"
          alt="Two adults in an attentive conversation at a sunlit table"
          eager
        />
      </section>
      <section className="container primary-story">
        <Eyebrow>Our approach</Eyebrow>
        <div>
          <h2>
            A directory approach
            <br />
            to primary care.
          </h2>
          <p>
            DPC is a primary care model in which patients pay a practice a
            recurring fee for a defined set of services. Our directory approach
            focuses on the details that help you evaluate a practice: location,
            services, membership terms, and ways to contact the care team.
          </p>
          <div className="primary-details">
            <section>
              <h3>Understand the membership</h3>
              <p>
                Ask about recurring fees, enrollment charges, cancellation
                terms, and which visits or services are included. Confirm
                whether lab work, imaging, or other assessments carry separate
                costs.
              </p>
            </section>
            <section>
              <h3>Compare access and services</h3>
              <p>
                Ask how appointments, virtual visits, messaging, and after-hours
                questions are handled. Discuss your priorities—routine primary
                care, preventive care, or follow-up on results—with the practice
                directly.
              </p>
            </section>
          </div>
          <p>
            <a
              href="https://www.aafp.org/practice-operations/practice-and-payment-models/direct-primary-care"
              target="_blank"
              rel="noreferrer"
            >
              Read the AAFP overview of direct primary care
            </a>
          </p>
          <Action secondary to="/assessments">
            Read assessment guides
          </Action>
        </div>
      </section>
      <section
        className="container membership-faq"
        aria-labelledby="membership-questions"
      >
        <Eyebrow>Membership questions</Eyebrow>
        <h2 id="membership-questions">DPC and membership questions</h2>
        <div className="faq-grid">
          <section>
            <h3>Is a DPC membership health insurance?</h3>
            <p>
              No. A DPC membership is an agreement for specified primary care
              services. Hospital care, specialist care, and other services may
              fall outside that agreement. Review what is included with the
              practice and consider your insurance needs separately.
            </p>
          </section>
          <section>
            <h3>Are assessments included in a practice membership?</h3>
            <p>
              Inclusions vary by practice. Do not assume that blood tests, VO₂
              max testing, or a DEXA scan are included. Our assessment guides
              explain these tests; each practice confirms its own services,
              pricing, and clinical recommendations.
            </p>
          </section>
          <section>
            <h3>Who is {BRAND} for?</h3>
            <p>
              Adults interested in blood biomarkers, fitness, nutrition, and
              long-term health. The guides define technical terms; no medical or
              training background is required.
            </p>
          </section>
          <section>
            <h3>Do I need a membership to read?</h3>
            <p>
              No. All articles and sample reports are free to explore without an
              account. Saved articles stay in the browser where you save them.
            </p>
          </section>
          <section>
            <h3>What can I learn about assessments?</h3>
            <p>
              Blood-test guides cover lipids, glucose, inflammation, and
              hemoglobin. VO₂ max covers aerobic capacity. The DEXA scan guide
              covers fat mass, lean soft tissue, and bone mineral content.
            </p>
          </section>
          <section>
            <h3>Where should I begin?</h3>
            <p>
              Open an assessment guide to understand a test, or browse the
              journal for nutrition, exercise, and sleep topics. Jane’s profile
              shows how results can be compared across report dates.
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
export function HealthOverview() {
  const metrics = [blood[0], vo2, dexa[4]];
  return (
    <div className="container health">
      <div className="health-topline">
        <span>My Health / Overview</span>
        <span className="demo-pill">
          <span /> {MEMBER_PROFILE.name}
        </span>
      </div>
      <section className="health-intro">
        <div>
          <Eyebrow>{MEMBER_PROFILE.age} years old · Member profile</Eyebrow>
          <h1>
            {MEMBER_PROFILE.name}
            <span className="ochre-dot">.</span>
          </h1>
          <p>
            Blood biomarkers, VO₂ max, and DEXA body composition. Select an
            assessment to review individual measurements, report dates, and
            result trends.
          </p>
        </div>
        <div className="profile-date">
          <span>Latest results</span>
          <strong>December 3, 2026</strong>
          <small>3 assessments · 3 report dates</small>
        </div>
      </section>
      <div className="health-cards">
        {services.map((s, i) => (
          <Link to={`/my-health/${s.id}`} className="health-card" key={s.id}>
            <div className="health-card-heading">
              <span>{s.name}</span>
              <ArrowUpRight size={21} />
            </div>
            <span className="health-card-label">{metrics[i].name}</span>
            <div className="health-card-value">
              {valueLabel(metrics[i], 2)}
              <small>{metrics[i].unit}</small>
            </div>
            <Sparkline values={metrics[i].values} />
            <span className="health-card-footer">
              Explore results <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>
      <p className="sample-notice">
        {MEMBER_PROFILE.name} is a fictional member. These illustrative results
        are not personal health records or clinical guidance.
      </p>
      <section className="health-history">
        <Eyebrow>Your history</Eyebrow>
        <h2>Assessment timeline.</h2>
        <div>
          {[...dates].reverse().map((d, i) => (
            <div className="timeline-row" key={d}>
              <span className="timeline-dot" />
              <strong>
                {["December 3, 2026", "June 3, 2026", "December 3, 2025"][i]}
              </strong>
              <span>Blood tests · VO₂ max · DEXA scan</span>
              <Link
                className="text-link"
                to={`/my-health/blood-tests?date=${d}`}
              >
                View results <ArrowUpRight size={17} />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
