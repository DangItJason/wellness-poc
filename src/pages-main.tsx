import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Activity, MoveUpRight } from "lucide-react";
import { articles } from "./data/articles";
import { services, blood, vo2, dexa, dates, valueLabel } from "./data/results";
import { Action, Eyebrow, Photo, Story } from "./components/ui";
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
              36.8 <small>mL/kg/min</small>
            </p>
            <svg
              viewBox="0 0 360 100"
              role="img"
              aria-label="VO₂ max sample history: 35.6, 37.1, 36.8"
            >
              <path
                d="M10 88L180 15L350 30"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              {[
                [10, 88],
                [180, 15],
                [350, 30],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="5" fill="currentColor" />
              ))}
            </svg>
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
            Become a member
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
                <Link to={`/my-health/${s.id}`}>View sample results</Link>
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
          <Action to={`/my-health/${s.id}`}>View sample results</Action>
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
        <Eyebrow>The proposed service</Eyebrow>
        <div>
          <h2>
            Your life has a story.
            <br />
            Your care can hold the context.
          </h2>
          <p>
            The idea is simple: bring a continuing primary-care relationship
            into a broader approach to healthy living. A place for conversations
            about your health, alongside the information you choose to explore.
          </p>
          <div className="primary-details">
            <section>
              <h3>A continuing care relationship</h3>
              <p>
                A proposed DPC-style model centered on continuity: getting to
                know a person’s context over time.
              </p>
            </section>
            <section>
              <h3>How it fits with your health information</h3>
              <p>
                Education and assessment information can be starting points for
                a more informed conversation about health.
              </p>
            </section>
          </div>
          <p className="terms-note">
            The service is being developed. Membership details and availability
            are still to be defined.
          </p>
          <Action secondary to="/assessments">
            Explore assessments
          </Action>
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
          <span /> Sample results
        </span>
      </div>
      <section className="health-intro">
        <div>
          <Eyebrow>Demo profile</Eyebrow>
          <h1>
            Your health.
            <br />
            <span className="serif-italic">In perspective.</span>
          </h1>
          <p>
            A fictional history to explore. One place to see the details and how
            they change.
          </p>
        </div>
        <div className="profile-date">
          <span>Latest sample</span>
          <strong>December 3, 2026</strong>
          <small>3 assessments · 3 sample dates</small>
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
            <svg viewBox="0 0 300 90" aria-hidden="true">
              <path
                d={
                  i === 0
                    ? "M5 12L150 50L295 62"
                    : i === 1
                      ? "M5 75L150 10L295 23"
                      : "M5 12L150 40L295 66"
                }
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <span className="health-card-footer">
              Explore results <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>
      <p className="sample-notice">
        These results are fictional interface examples. They are not personal
        health records or clinical guidance.
      </p>
      <section className="health-history">
        <Eyebrow>Your sample timeline</Eyebrow>
        <h2>A view over time.</h2>
        <div>
          {[...dates].reverse().map((d, i) => (
            <div className="timeline-row" key={d}>
              <span className="timeline-dot" />
              <strong>
                {["December 3, 2026", "June 3, 2026", "December 3, 2025"][i]}
              </strong>
              <span>Blood tests · VO₂ max · DEXA body composition</span>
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
