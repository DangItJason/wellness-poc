import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Activity, MoveUpRight } from "lucide-react";
import { BRAND } from "./config";
import { articles } from "./data/articles";
import { services, blood, vo2, dexa, dates, valueLabel } from "./data/results";
import { Action, Eyebrow, Photo, Story, Sparkline } from "./components/ui";
import { NotFound, type ReadingProps } from "./pages-editorial";
export function Home({ saved, toggle }: ReadingProps) {
  return (
    <>
      <section className="home-hero container">
        <div className="home-hero-copy">
          <Eyebrow>Healthy aging, on your terms</Eyebrow>
          <h1>
            Keep doing
            <br />
            <span className="serif-italic">what matters.</span>
          </h1>
          <p>
            {BRAND} is a healthy-aging platform in development, with practical education for adults who want to stay active and independent.
          </p>
          <p className="hero-description">
            Start with clear guides to movement, recovery, and health measurements. Make sense of your options, with the life you want to live in mind.
          </p>
          <Action to="/learn">Explore education</Action>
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
              The walk you look forward to.
              <br />The freedom to choose it.
            </span>
            <span>Life beyond the numbers</span>
          </div>
        </div>
      </section>
      <div className="principle-strip container">
        <span>Start with your life.</span>
        <span>Understand your options.</span>
        <span>Choose your next step.</span>
      </div>
      <section className="container home-journal">
        <div className="section-heading">
          <div>
            <Eyebrow>The journal</Eyebrow>
            <h2>
              Strength, rest,
              <br />and everyday health.
            </h2>
          </div>
          <Action secondary to="/learn">
            Explore the journal
          </Action>
        </div>
        <p className="section-introduction">Useful answers to real questions, with sources you can check and practical ideas to consider in your own circumstances.</p>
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
                What can a
                <br />
                <span className="serif-italic">measurement tell you?</span>
              </h2>
            </div>
            <p>
              Learn what blood tests, VO₂ max, and a DEXA scan measure—and what they cannot tell you alone. These guides and fictional reports are available to explore; testing is not offered through this preview.
            </p>
          </div>
          <ServiceRows />
        </div>
      </section>
      <section className="container sample-intro">
        <div>
          <Eyebrow>Explore a sample report</Eyebrow>
          <h2>
            A result is
            <br />
            a starting point.
          </h2>
          <p>
            Choose a measurement and compare sample dates. See how units and history appear together, without treating a change in the number as a diagnosis or a goal.
          </p>
          <Action to="/my-health">View sample results</Action>
        </div>
        <div className="sample-preview">
          <div className="preview-heading">
            <span>
              <Activity size={18} /> A fictional health history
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
            <span>Sample values, not health targets.</span>
            <MoveUpRight size={18} />
          </div>
        </div>
      </section>
      <section className="container company-story" aria-labelledby="company-heading">
        <Eyebrow>Why we’re building {BRAND}</Eyebrow>
        <h2 id="company-heading">The purpose is your life.</h2>
        <div className="company-columns">
          <p>Strength to carry the shopping. Energy for a day out. Confidence on the stairs. Our starting point is the everyday capability people want to keep as they age—and the choices that matter to them.</p>
          <p>We’re building toward support that can evolve as people’s needs change. Today, you can read practical education and explore assessment information. Membership and care services remain in development.</p>
        </div>
      </section>
      <section className="care-band container">
        <Photo
          name="conversation"
          alt="Two adults talking at a table in a bright room"
        />
        <div>
          <Eyebrow>Membership in development</Eyebrow>
          <h2>
            Support that knows
            <br />
            what matters to you.
          </h2>
          <p>
            Our membership concept brings everyday health questions and a proposed continuing care relationship into the same conversation. Explore the idea and what is still being defined.
          </p>
          <Action secondary to="/primary-care">
            Explore membership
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
          Understand the test.
          <br /><span className="serif-italic">Know its limits.</span>
        </h1>
        <p>
          Explore blood tests, VO₂ max, and a DEXA scan: what each measures and what needs interpretation. You can browse fictional reports here; this preview does not offer testing or appointments.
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
            Fictional report. No account needed. Testing is not available through this preview.
          </span>
        </div>
        <Photo name={s.image} alt={s.alt} eager />
      </section>
      <section className="container service-overview">
        <div>
          <Eyebrow>The assessment</Eyebrow>
          <h2>
            What it measures.
            <br />
            What it leaves open.
          </h2>
        </div>
        <div className="service-facts">
          <div>
            <span>01</span>
            <h3>The focus</h3>
            <p>
              {s.id === "blood-tests"
                ? "Biomarkers are measurements that help answer health questions. This example shows eight blood-test values, each with its unit."
                : s.id === "vo2-max"
                  ? "Maximum oxygen use during intense exercise, expressed here as milliliters of oxygen per kilogram of body weight per minute (mL/kg/min)."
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
            <h3>Compare sample dates</h3>
            <p>
              Choose a date to see numerical changes. These examples do not identify a healthy target, interpret a result, or recommend a testing schedule.
            </p>
          </div>
        </div>
      </section>
      <section className="container assessment-context">
        <h2>Before a number becomes a decision</h2>
        <p>{s.limits}</p>
        <p>Read the source: <a href={s.source.href}>{s.source.label}</a>.</p>
        {s.id === "vo2-max" && <p>Definition: <a href="https://med.virginia.edu/research/core/exercise-physiology-core-laboratory/fitness-assessment-for-community-members/vo2-max-testing">University of Virginia — VO₂ max</a>.</p>}
        {s.id === "dexa" && <p>For the distinctions between tissues and scan types, read our <Link to="/learn/numeri-narrant">DEXA scan report guide</Link>, with sources from professional organizations.</p>}
      </section>
      <section className="container related-topic">
        <Eyebrow>Keep exploring</Eyebrow>
        <h2>Read the explanation behind the result.</h2>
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
          <Eyebrow>Proposed membership</Eyebrow>
          <h1>
            Support for the
            <br />life you want to live<span className="ochre-dot">.</span>
          </h1>
          <p>
            We’re exploring a membership built around everyday well-being and a continuing care relationship. The aim is support that takes your priorities seriously as your needs change.
          </p>
          <p className="membership-status">Membership is not open. This page explains the concept; it does not offer enrollment, appointments, or care.</p>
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
            A relationship with
            <br />
            room for your priorities.
          </h2>
          <p>
            Being able to travel, work in the garden, or keep a familiar routine can give a health conversation its purpose. Our proposed approach connects those priorities with education, assessment information, and an ongoing primary-care relationship.
          </p>
          <div className="primary-details">
            <section>
              <h3>The relationship we’re exploring</h3>
              <p>
                The intention is to get to know a person over time, so conversations can build on their circumstances and goals. The clinical team, scope of care, and access arrangements have not been established.
              </p>
            </section>
            <section>
              <h3>Education you can use now</h3>
              <p>
                Read about movement, food, recovery, and health measurements. Bring useful questions to your own healthcare professional; you do not need a membership to use the journal.
              </p>
            </section>
          </div>
          <p className="terms-note">
            Before membership opens, the services, fees, eligibility, availability, and responsibilities for follow-up need to be defined. No particular test, consultation, or benefit is currently included or promised.
          </p>
          <Action secondary to="/assessments">
            Read assessment guides
          </Action>
        </div>
      </section>
      <section className="container membership-faq" aria-labelledby="membership-questions">
        <Eyebrow>Membership questions</Eyebrow>
        <h2 id="membership-questions">What you can do today</h2>
        <div className="faq-grid">
          <section><h3>Can I become a member?</h3><p>Not yet. This is an information preview of the proposed approach. There is no enrollment, payment, or booking process.</p></section>
          <section><h3>Do I need a membership to read?</h3><p>No. All articles and sample reports are free to explore without an account. Saved articles stay in the browser where you save them.</p></section>
          <section><h3>Are assessments or primary care available here?</h3><p>No. The assessment pages explain tests and show fictional results. They do not provide testing, clinical interpretation, or a clinician relationship.</p></section>
          <section><h3>What will membership cost or include?</h3><p>Those details are not confirmed. Insurance arrangements and HSA/FSA eligibility have not been established either.</p></section>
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
        <span>Sample results / Overview</span>
        <span className="demo-pill">
          <span /> Sample results
        </span>
      </div>
      <section className="health-intro">
        <div>
          <Eyebrow>Demo profile</Eyebrow>
          <h1>
            Explore a
            <br />
            <span className="serif-italic">sample history.</span>
          </h1>
          <p>
            Open a report, choose a date, and compare measurements. Every value is fictional; this is a demonstration, not your personal health record.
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
            <Sparkline values={metrics[i].values} />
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
        <Eyebrow>Sample timeline</Eyebrow>
        <h2>Compare sample dates.</h2>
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
