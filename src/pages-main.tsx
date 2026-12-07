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
          <Eyebrow>For a life well lived</Eyebrow>
          <h1>
            More life.
            <br />
            More <span className="serif-italic">you.</span>
          </h1>
          <p>
            Understand your health.
            <br />
            Make room for what matters.
          </p>
          <p className="hero-description">
            A considered approach to healthy living, bringing education,
            assessments, and the idea of continuing care together.
          </p>
          <Action to="/learn">Explore education</Action>
          <div className="hero-footnote">
            <span className="small-cross">✳</span>
            <span>Curiosity is a good place to start.</span>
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
              Everyday capability.
              <br />A lifetime of possibility.
            </span>
            <span>01 — A new perspective</span>
          </div>
        </div>
      </section>
      <div className="principle-strip container">
        <span>Learn with curiosity.</span>
        <span>Measure with context.</span>
        <span>Live with intention.</span>
      </div>
      <section className="container home-journal">
        <div className="section-heading">
          <div>
            <Eyebrow>The journal</Eyebrow>
            <h2>
              A little knowledge.
              <br />A new perspective.
            </h2>
          </div>
          <Action secondary to="/learn">
            Explore the journal
          </Action>
        </div>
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
              <Eyebrow>Know a little more</Eyebrow>
              <h2>
                Your health,
                <br />
                <span className="serif-italic">in more detail.</span>
              </h2>
            </div>
            <p>
              Start with a clearer picture. Explore three assessments and the
              information behind each one.
            </p>
          </div>
          <ServiceRows />
        </div>
      </section>
      <section className="container sample-intro">
        <div>
          <Eyebrow>My Health · Sample results</Eyebrow>
          <h2>
            See the details.
            <br />
            Follow the bigger picture.
          </h2>
          <p>
            Measurements become easier to explore when they’re together. Take a
            look at a fictional health history, one result at a time.
          </p>
          <Action to="/my-health">View sample results</Action>
        </div>
        <div className="sample-preview">
          <div className="preview-heading">
            <span>
              <Activity size={18} /> Your health, at a glance
            </span>
            <span>Sample</span>
          </div>
          <div className="preview-metric">
            <span>VO₂ max</span>
            <p>
              {valueLabel(vo2, 2)} <small>{vo2.unit}</small>
            </p>
            <Sparkline
              values={vo2.values}
              label={`${vo2.name} sample history: ${vo2.values.join(", ")} ${vo2.unit}`}
            />
            <div className="preview-dates">
              <span>Dec 2025</span>
              <span>Jun 2026</span>
              <span>Dec 2026</span>
            </div>
          </div>
          <div className="preview-footer">
            <span>One history. A clearer view.</span>
            <MoveUpRight size={18} />
          </div>
        </div>
      </section>
      <section className="care-band container">
        <Photo
          name="conversation"
          alt="Two adults talking at a table in a bright room"
        />
        <div>
          <Eyebrow>A continuing relationship</Eyebrow>
          <h2>
            Health is personal.
            <br />
            Care should feel that way.
          </h2>
          <p>
            Discover our proposed approach to primary care: a continuing
            relationship that has room for your life and your health
            information.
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
          A closer look.
          <br />A clearer <span className="serif-italic">picture.</span>
        </h1>
        <p>
          Explore three ways to understand your measurements, with sample
          reports that make the details easy to see.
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
                  Explore assessment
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
            Explore a fictional example. No account needed.
          </span>
        </div>
        <Photo name={s.image} alt={s.alt} eager />
      </section>
      <section className="container service-overview">
        <div>
          <Eyebrow>The assessment</Eyebrow>
          <h2>
            A view with
            <br />
            more context.
          </h2>
        </div>
        <div className="service-facts">
          <div>
            <span>01</span>
            <h3>The focus</h3>
            <p>
              {s.id === "blood-tests"
                ? "Individual biomarkers, each shown with its measurement unit."
                : s.id === "vo2-max"
                  ? "Aerobic capacity, shown in mL/kg/min."
                  : "Body composition: fat mass, lean soft tissue, and bone mineral content."}
            </p>
          </div>
          <div>
            <span>02</span>
            <h3>The sample report</h3>
            <p>
              {s.id === "blood-tests"
                ? "Eight fictional biomarkers with a searchable list and individual histories."
                : s.id === "vo2-max"
                  ? "Three fictional measurements from an example treadmill assessment."
                  : "Three fictional scans with composition totals and derived body-fat percentages."}
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>A view over time</h3>
            <p>
              Choose a sample date. Explore each result and its numerical change
              from the previous sample.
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
        <Eyebrow>Keep exploring</Eyebrow>
        <h2>A little more understanding.</h2>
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
          <Eyebrow>Room for a relationship</Eyebrow>
          <h1>
            Primary care<span className="ochre-dot">.</span>
          </h1>
          <p>
            A proposed approach to ongoing primary care, built around a
            continuing relationship and a fuller understanding of your health.
          </p>
          <Action secondary to="/learn">
            Start with education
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
