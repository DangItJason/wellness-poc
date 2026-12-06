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
          <Eyebrow>Health for the life you live</Eyebrow>
          <h1>
            Keep doing
            <br />
            <span className="serif-italic">what matters.</span>
          </h1>
          <p>
            {BRAND} is a health and well-being platform for people who want to feel strong, stay active, and make informed choices about their health.
          </p>
          <p className="hero-description">
            Explore practical guides to movement, recovery, and health measurements. Build your understanding around the things that matter to you, from everyday energy to your next adventure.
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
              A weekend outside.
              <br />A little room to explore.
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
              Learn what blood tests, VO₂ max, and a DEXA scan measure. Explore the reports, understand the limits, and find useful questions to bring to your next health conversation.
            </p>
          </div>
          <ServiceRows />
        </div>
      </section>
      <section className="container sample-intro">
        <div>
          <Eyebrow>Meet {MEMBER_PROFILE.name}</Eyebrow>
          <h2>
            A result is
            <br />
            a starting point.
          </h2>
          <p>
            Follow Jane’s health history, from individual measurements to changes over time. Open a report and choose a date to explore the details.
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
      <section className="container company-story" aria-labelledby="company-heading">
        <Eyebrow>The {BRAND} approach</Eyebrow>
        <h2 id="company-heading">The purpose is your life.</h2>
        <div className="company-columns">
          <p>Strength for a new challenge. Energy for a full week. Time to recover and enjoy it. Health has a place in your workouts, your workday, and your plans with friends—not just on a report.</p>
          <p>We bring practical education and clear assessment information together, with your whole life in mind. Make sense of your options today and build an approach to well-being that can change with you.</p>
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
            Support that knows
            <br />
            what matters to you.
          </h2>
          <p>
            Everyday health questions belong in the context of your life. Explore our approach to membership, grounded in useful understanding and the priorities that matter to you.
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
          Understand the test.
          <br /><span className="serif-italic">Know its limits.</span>
        </h1>
        <p>
          Explore blood tests, VO₂ max, and a DEXA scan: what each measures, how to read a report, and what needs interpretation. Start with a guide, then take a closer look at sample results.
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
                ? "Eight sample biomarkers with a searchable list and individual histories."
                : s.id === "vo2-max"
                  ? "Three sample measurements from an example treadmill assessment."
                  : "Three sample scans with composition totals and derived body-fat percentages."}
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
          <Eyebrow>Membership</Eyebrow>
          <h1>
            Support for the
            <br />life you want to live<span className="ochre-dot">.</span>
          </h1>
          <p>
            Our approach to membership starts with you: your routines, your interests, and what you want to make room for. Everyday energy, fitness, recovery, and long-term health belong in the same conversation.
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
            Your priorities.
            <br />
            A clearer way forward.
          </h2>
          <p>
            Finding a rhythm between work and workouts. Making time for sleep. Planning a trip or trying something new. Our membership philosophy starts with the life around your health goals: useful understanding, a view of the whole person, and room for priorities to change.
          </p>
          <div className="primary-details">
            <section>
              <h3>A personal starting point</h3>
              <p>
                Your health questions sit alongside work, relationships, routines, and the things you enjoy. Those priorities guide what useful support looks like, whether you’re building a routine, taking on a challenge, or changing direction.
              </p>
            </section>
            <section>
              <h3>Understanding you can use</h3>
              <p>
                Read about movement, food, recovery, and health measurements. Bring useful questions to your own healthcare professional; you do not need a membership to use the journal.
              </p>
            </section>
          </div>
          <Action secondary to="/assessments">
            Read assessment guides
          </Action>
        </div>
      </section>
      <section className="container membership-faq" aria-labelledby="membership-questions">
        <Eyebrow>Membership questions</Eyebrow>
        <h2 id="membership-questions">A few useful answers</h2>
        <div className="faq-grid">
          <section><h3>Who is {BRAND} for?</h3><p>People who want to understand their health and make room for movement, rest, and the things they enjoy. You do not need to be an athlete or have every habit figured out.</p></section>
          <section><h3>Do I need a membership to read?</h3><p>No. All articles and sample reports are free to explore without an account. Saved articles stay in the browser where you save them.</p></section>
          <section><h3>What can I learn about assessments?</h3><p>Our guides explain blood tests, VO₂ max, and a DEXA scan. Sample reports show how measurements and history fit together, while each guide explains what needs professional interpretation.</p></section>
          <section><h3>Where should I begin?</h3><p>Choose a question that matters to you—building strength, making time for recovery, or understanding a measurement. The journal is a useful starting point, with related reading to help you explore further.</p></section>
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
            {MEMBER_PROFILE.name}<span className="ochre-dot">.</span>
          </h1>
          <p>
            Your assessments, together. Review your latest results and follow your health history over time.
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
        {MEMBER_PROFILE.name} is a fictional member. These illustrative results are not personal health records or clinical guidance.
      </p>
      <section className="health-history">
        <Eyebrow>Your history</Eyebrow>
        <h2>A year in perspective.</h2>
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
