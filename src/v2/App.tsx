import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
  type LinkProps,
} from "react-router-dom";
import {
  Activity,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Heart,
  Leaf,
  MapPin,
  Menu,
  Search,
  SlidersHorizontal,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { VersionSwitch } from "../VersionSwitch";
import { articles, type Article } from "../data/articles";
import { asset } from "../config";
import {
  ageAt,
  dates,
  displayDate,
  foods,
  glucoseContext,
  initialProfile,
  isKit,
  kits,
  measures,
  parseReport,
  providerRecords,
  reportErrors,
  rowError,
  sampleReport,
  supplements,
  type Kit,
  type Kind,
  type Measure,
  type Profile,
  type Report,
} from "./model";
import "./styles.css";
function safeGet<T>(key: string, fallback: T, session = false): T {
  try {
    const value = (session ? sessionStorage : localStorage).getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
function useStored<T>(key: string, initial: T, session = false) {
  const [value, set] = useState<T>(() => safeGet(key, initial, session));
  useEffect(() => {
    try {
      (session ? sessionStorage : localStorage).setItem(
        key,
        JSON.stringify(value),
      );
    } catch {
      /* The demonstration works without storage. */
    }
  }, [key, value, session]);
  return [value, set] as const;
}
const Context = createContext<null | {
  kit: Kit;
  setKit: (v: Kit) => void;
  profile: Profile;
  setProfile: (p: Profile) => void;
  saved: string[];
  toggleSave: (s: string) => void;
  reports: Report[];
  setReports: (r: Report[]) => void;
  draft: Report | null;
  setDraft: (r: Report | null) => void;
}>(null);
const useApp = () => useContext(Context)!;
function PLink({ to, ...props }: LinkProps) {
  const { kit } = useApp();
  let target = typeof to === "string" ? to : "/";
  if (target.startsWith("/")) {
    const [path, query = ""] = target.split("?");
    const p = new URLSearchParams(query);
    p.set("kit", kit);
    target = "/v2" + (path === "/" ? "" : path) + "?" + p.toString();
  }
  return <Link to={target} {...props} />;
}
function ButtonLink({
  children,
  to,
  secondary = false,
}: {
  children: ReactNode;
  to: string;
  secondary?: boolean;
}) {
  return (
    <PLink className={"p-button" + (secondary ? " p-secondary" : "")} to={to}>
      {children}
    </PLink>
  );
}
function Label({ children }: { children: ReactNode }) {
  return <span className="p-label">{children}</span>;
}
function Intro({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="p-intro">
      <div>
        <Label>{eyebrow}</Label>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav className="p-crumbs" aria-label="Breadcrumb">
      <PLink to="/">Home</PLink>
      {items.map((i, n) => (
        <span key={n}>
          {" "}
          / {i.to ? <PLink to={i.to}>{i.label}</PLink> : i.label}
        </span>
      ))}
    </nav>
  );
}
function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cb = useRef(close);
  cb.current = close;
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    const dialog = ref.current!;
    dialog.showModal();
    return () => {
      dialog.close();
      if (old?.isConnected) old.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="p-modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        cb.current();
      }}
    >
      <div className="p-modal-top">
        <h2>{title}</h2>
        <button
          className="p-icon-button"
          onClick={close}
          aria-label={"Close " + title}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function V2App() {
  const location = useLocation(),
    navigate = useNavigate();
  const explicit = new URLSearchParams(location.search).get("kit");
  const [remembered, setRemembered] = useState<Kit>(() => {
    try {
      const v = localStorage.getItem("panacea-appearance");
      return isKit(v) ? v : "coast";
    } catch {
      return "coast";
    }
  });
  const kit = isKit(explicit) ? explicit : remembered;
  const [profile, setProfile] = useStored<Profile>(
    "panacea-sample-profile",
    initialProfile,
    true,
  );
  const [saved, setSaved] = useStored<string[]>("panacea-saved", []);
  const [reports, setReports] = useStored<Report[]>(
    "panacea-sample-reports",
    [],
    true,
  );
  const [draft, setDraft] = useStored<Report | null>(
    "panacea-import-draft",
    null,
    true,
  );
  const [styleOpen, setStyleOpen] = useState(false),
    [menu, setMenu] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem("panacea-appearance", kit);
    } catch {}
  }, [kit]);
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
    const title =
      location.pathname.split("/").filter(Boolean).at(-1) || "Welcome";
    document.title = `${title === "v2" ? "More life. More you." : title.replaceAll("-", " ")} — Panacea`;
  }, [location.pathname]);
  function setKit(value: Kit) {
    setRemembered(value);
    const p = new URLSearchParams(location.search);
    p.set("kit", value);
    navigate(
      { ...location, search: "?" + p.toString() },
      { preventScrollReset: true },
    );
  }
  function toggleSave(id: string) {
    const exists = saved.includes(id);
    setSaved((saved) =>
      exists ? saved.filter((v) => v !== id) : [...saved, id],
    );
    setNotice(exists ? "Removed from saved items." : "Added to saved items.");
  }
  const value = {
    kit,
    setKit,
    profile,
    setProfile,
    saved,
    toggleSave,
    reports,
    setReports,
    draft,
    setDraft,
  };
  const nav = [
    ["Learn", "/learn"],
    ["My Health", "/my-health"],
    ["Find Care", "/find-care"],
    ["Wellness Resources", "/resources"],
  ];
  return (
    <Context.Provider value={value}>
      <div className="panacea-v2" data-kit={kit}>
        <a className="p-skip" href="#p-main">
          Skip to content
        </a>
        <div className="p-announcement">
          A little more understanding. A life full of possibility.
        </div>
        <header className="p-header">
          <div className="p-header-inner">
            <PLink to="/" className="p-wordmark" aria-label="Panacea home">
              panacea
            </PLink>
            <nav className="p-desktop-nav" aria-label="Main navigation">
              {nav.map(([label, to]) => (
                <PLink
                  key={to}
                  to={to}
                  aria-current={
                    location.pathname.startsWith("/v2" + to)
                      ? "page"
                      : undefined
                  }
                >
                  {label}
                </PLink>
              ))}
            </nav>
            <div className="p-header-tools">
              <button
                className="p-style-button"
                aria-haspopup="dialog"
                onClick={() => setStyleOpen(true)}
              >
                <span className="p-style-swatch" /> <span>Style</span>
                <ChevronDown size={12} />
              </button>
              <VersionSwitch />
              <button
                className="p-icon-button p-menu"
                aria-expanded={menu}
                aria-controls="p-mobile-nav"
                aria-label="Navigation menu"
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
          {menu && (
            <nav
              id="p-mobile-nav"
              className="p-mobile-nav"
              aria-label="Mobile navigation"
              onKeyDown={(e) => {
                if (e.key === "Escape") setMenu(false);
              }}
            >
              {nav.map(([label, to]) => (
                <PLink to={to} key={to}>
                  {label}
                </PLink>
              ))}
            </nav>
          )}
        </header>
        <div className="sr-only" role="status">
          {notice}
        </div>
        <main id="p-main">
          <Routes>
            <Route path="/v2" element={<Home />} />
            <Route path="/v2/learn" element={<Knowledge />} />
            <Route path="/v2/learn/glossary" element={<Glossary />} />
            <Route path="/v2/learn/:slug" element={<Guide />} />
            <Route path="/v2/my-health" element={<Health />} />
            <Route path="/v2/my-health/profile" element={<ProfilePage />} />
            <Route path="/v2/my-health/import" element={<ImportPage />} />
            <Route path="/v2/my-health/:type" element={<Results />} />
            <Route path="/v2/find-care" element={<Care />} />
            <Route path="/v2/find-care/:id" element={<CareDetail />} />
            <Route path="/v2/resources" element={<Resources />} />
            <Route
              path="/v2/resources/supplements"
              element={<SupplementIndex />}
            />
            <Route
              path="/v2/resources/supplements/:id"
              element={<SupplementDetail />}
            />
            <Route path="/v2/resources/food" element={<FoodIndex />} />
            <Route path="/v2/resources/food/:id" element={<FoodDetail />} />
            <Route path="/v2/compare" element={<Compare />} />
            <Route path="*" element={<Missing />} />
          </Routes>
        </main>
        <footer className="p-footer">
          <div>
            <PLink to="/" className="p-wordmark">
              panacea
            </PLink>
            <h2>
              For the life
              <br />
              you want to live.
            </h2>
          </div>
          <div>
            <Label>Find your way</Label>
            {nav.map(([label, to]) => (
              <PLink key={to} to={to}>
                {label}
              </PLink>
            ))}
          </div>
          <div>
            <Label>A thoughtful beginning</Label>
            <p>
              Education, health context, and everyday resources. Together in one
              place.
            </p>
            <PLink to="/compare">Explore the five styles</PLink>
          </div>
          <div className="p-footer-base">
            <span>© 2026 Panacea · V2 prototype</span>
            <span>
              Educational demonstration. Fictional health and directory data. No
              clinical review, booking, or purchases.
            </span>
          </div>
        </footer>
        {styleOpen && (
          <Modal title="Find your feeling" close={() => setStyleOpen(false)}>
            <p>
              One platform. Five ways to feel at home. Your place and progress
              stay with you.
            </p>
            <div className="p-style-list">
              {kits.map((k) => (
                <button
                  className="p-style-option"
                  key={k.id}
                  aria-pressed={kit === k.id}
                  onClick={() => setKit(k.id)}
                >
                  <span className="p-palette">
                    {k.colors.map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <span>
                    <strong>{k.name}</strong>
                    <small>{k.mood}</small>
                  </span>
                  {kit === k.id && <Check size={20} />}
                </button>
              ))}
            </div>
            <PLink
              className="p-text-link"
              to="/compare"
              onClick={() => setStyleOpen(false)}
            >
              Compare all five styles
            </PLink>
            <p className="p-small">
              Coast is our recommended starting point. Your selection is saved
              on this browser and included in page links.
            </p>
          </Modal>
        )}
      </div>
    </Context.Provider>
  );
}
function Home() {
  return (
    <>
      <section className="p-home-hero">
        <div className="p-hero-copy">
          <Label>Wellness, for the life you want</Label>
          <h1>
            More life.
            <br />
            <em>More you.</em>
          </h1>
          <p>
            Understand your body. Find your people.
            <br />
            Make room for the things that make life feel good.
          </p>
          <div className="p-actions">
            <ButtonLink to="/learn">Find your starting point</ButtonLink>
            <ButtonLink secondary to="/my-health">
              Explore sample health
            </ButtonLink>
          </div>
          <div className="p-hero-note">
            <span className="p-line" />A considered approach to living well.
          </div>
        </div>
        <figure className="p-hero-image">
          <img
            src={asset("lake")}
            alt="A quiet alpine lake reflecting forest and mountains in soft daylight"
            width="2200"
            height="1467"
            fetchPriority="high"
          />
          <figcaption>Make space for a life well lived.</figcaption>
        </figure>
      </section>
      <section className="p-paths p-container">
        <div className="p-section-title">
          <Label>A place to begin</Label>
          <h2>
            Your wellbeing.
            <br />
            <em>A little more connected.</em>
          </h2>
          <p>
            Good questions deserve clear answers. Start with what matters to you
            today.
          </p>
        </div>
        <div className="p-path-grid">
          {[
            {
              icon: BookOpen,
              title: "Understand a little more",
              text: "Clear guides to movement, rest, nutrition, and the numbers behind your health.",
              to: "/learn",
              action: "Explore the knowledge library",
            },
            {
              icon: Activity,
              title: "See the bigger picture",
              text: "Bring measurements into context, with the details that make them meaningful.",
              to: "/my-health",
              action: "View sample results",
            },
            {
              icon: Heart,
              title: "Find the right support",
              text: "Compare care options and the practical details that shape a good fit.",
              to: "/find-care",
              action: "Explore care options",
            },
          ].map((c) => (
            <PLink className="p-path-card" key={c.title} to={c.to}>
              <c.icon size={25} strokeWidth={1.3} />
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <span className="p-text-link">{c.action}</span>
            </PLink>
          ))}
        </div>
      </section>
      <section className="p-editorial-band">
        <div className="p-container p-split">
          <img
            src={asset("together")}
            alt="An older couple holding hands while walking outdoors"
            loading="lazy"
            width="900"
            height="1000"
          />
          <div>
            <Label>Built around a full life</Label>
            <h2>
              Health is personal.
              <br />
              <em>Living well is, too.</em>
            </h2>
            <p>
              The trail you want to walk. The meal you share. The everyday
              things you want to keep doing.
            </p>
            <p>
              Panacea connects useful knowledge with health context and
              practical support, so the next step feels a little clearer.
            </p>
            <ButtonLink to="/learn?topic=Strength+%26+mobility">
              Explore movement & strength
            </ButtonLink>
          </div>
        </div>
      </section>
      <section className="p-container p-section">
        <div className="p-section-row">
          <div>
            <Label>The knowledge library</Label>
            <h2>
              A little understanding
              <br />
              goes a long way.
            </h2>
          </div>
          <PLink className="p-text-link" to="/learn">
            Browse all guides
          </PLink>
        </div>
        <div className="p-card-grid">
          {[
            articles.find((a) => a.slug === "tempus-leniter")!,
            articles.find((a) => a.slug === "mens-et-motus")!,
            articles.find((a) => a.slug === "inter-omnia")!,
          ].map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>
      <section className="p-resource-banner p-container">
        <Leaf size={30} strokeWidth={1} />
        <div>
          <Label>Wellness in everyday life</Label>
          <h2>Good food. Informed choices.</h2>
          <p>
            Ingredient education and local food discovery, with the details
            close at hand.
          </p>
        </div>
        <ButtonLink secondary to="/resources">
          Explore wellness resources
        </ButtonLink>
      </section>
    </>
  );
}
const topicFor = (slug: string) =>
  ({
    "lorem-vitae": "Strength & mobility",
    "inter-omnia": "Understanding tests",
    "parva-initia": "Cardiorespiratory fitness",
    "tempus-leniter": "Sleep & rest",
    "vita-per-annos": "Healthy living",
    "mens-et-motus": "Strength & mobility",
    "quotidie-bene": "Nutrition",
    "quietis-spatium": "Sleep & rest",
    "numeri-narrant": "Bone health",
    "ars-vivendi": "Understanding tests",
    "novum-iter": "Healthy living",
    "in-aequilibrio": "Strength & mobility",
  })[slug] || "Understanding tests";
const topics = [
  "All topics",
  "Cardiovascular health",
  "Metabolic health",
  "Strength & mobility",
  "Cardiorespiratory fitness",
  "Bone health",
  "Nutrition",
  "Sleep & rest",
  "Understanding tests",
  "Healthy living",
];
const formatFor = (slug: string) =>
  ["inter-omnia", "numeri-narrant", "ars-vivendi"].includes(slug)
    ? "Measurement explainer"
    : "Practical guide";
function ArticleCard({ article: a }: { article: Article }) {
  const { saved, toggleSave } = useApp();
  return (
    <article className="p-article-card">
      <PLink to={"/learn/" + a.slug} tabIndex={-1} aria-hidden="true">
        <img
          src={asset(a.image)}
          alt={a.alt}
          width="600"
          height="440"
          loading="lazy"
        />
      </PLink>
      <div className="p-card-meta">
        <Label>{topicFor(a.slug)}</Label>
        <button
          className="p-icon-button"
          aria-label={(saved.includes(a.slug) ? "Unsave " : "Save ") + a.title}
          aria-pressed={saved.includes(a.slug)}
          onClick={() => toggleSave(a.slug)}
        >
          <Bookmark
            size={19}
            fill={saved.includes(a.slug) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <PLink to={"/learn/" + a.slug}>
        <h3>{a.title.replace("DEXA", "DXA")}</h3>
      </PLink>
      <p>{a.excerpt || a.deck}</p>
      <span className="p-small">
        {formatFor(a.slug)} · {a.minutes} min read
      </span>
    </article>
  );
}
const measurementGuides = [
  {
    slug: "ldl-cholesterol",
    title: "LDL cholesterol: one part of the picture",
    topic: "Cardiovascular health",
    ids: ["ldl", "total", "hdl", "triglycerides"],
  },
  {
    slug: "a1c-and-glucose",
    title: "HbA1c and fasting glucose answer different questions",
    topic: "Metabolic health",
    ids: ["hba1c", "glucose"],
  },
  {
    slug: "vo2-peak",
    title: "What a measured VO₂peak can tell you",
    topic: "Cardiorespiratory fitness",
    ids: ["vo2"],
  },
];
function Knowledge() {
  const [p, setP] = useSearchParams(),
    { saved } = useApp();
  const q = p.get("q") || "",
    topic = p.get("topic") || "All topics",
    format = p.get("format") || "All formats";
  const normalized = q
    .toLowerCase()
    .replaceAll("dexa", "dxa")
    .replaceAll("ldl cholesterol", "ldl")
    .replaceAll("vo2", "vo₂");
  const matching = articles.filter(
    (a) =>
      (topic === "All topics" || topicFor(a.slug) === topic) &&
      (format === "All formats" || format === formatFor(a.slug)) &&
      (!p.get("saved") || saved.includes(a.slug)) &&
      `${a.title} ${a.deck} ${topicFor(a.slug)} ${a.tags.join(" ")}`
        .toLowerCase()
        .replaceAll("dexa", "dxa")
        .includes(normalized),
  );
  const mg = measurementGuides.filter(
    (a) =>
      (topic === "All topics" || topic === a.topic) &&
      (format === "All formats" || format === "Measurement explainer") &&
      !p.get("saved") &&
      `${a.title} ${a.topic} ${a.ids.join(" ")}`
        .toLowerCase()
        .includes(normalized),
  );
  function filter(k: string, v: string) {
    const next = new URLSearchParams(p);
    v ? next.set(k, v) : next.delete(k);
    setP(next, { replace: true, preventScrollReset: true });
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Learn" }]} />
      <Intro
        eyebrow="The knowledge library"
        title="Understand more. Live well."
        description="Follow a question. Get to know a measurement. Find something useful for your everyday life."
        action={
          <PLink className="p-text-link" to="/learn/glossary">
            Browse the glossary
          </PLink>
        }
      />
      <div className="p-search-row">
        <label className="p-search">
          <Search size={20} />
          <input
            type="search"
            aria-label="Search knowledge library"
            placeholder="Try LDL cholesterol, sleep, or DEXA"
            value={q}
            onChange={(e) => filter("q", e.target.value)}
          />
        </label>
        <select
          aria-label="Guide format"
          value={format}
          onChange={(e) => filter("format", e.target.value)}
        >
          {["All formats", "Practical guide", "Measurement explainer"].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </select>
        <button
          className="p-button p-secondary"
          aria-pressed={!!p.get("saved")}
          onClick={() => filter("saved", p.get("saved") ? "" : "1")}
        >
          <Bookmark size={16} />
          Saved ({saved.filter((v) => !v.startsWith("care:")).length})
        </button>
      </div>
      <div className="p-topic-chips" aria-label="Filter by topic">
        {topics.map((t) => (
          <button
            key={t}
            aria-pressed={topic === t}
            onClick={() => filter("topic", t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="p-section-row p-results-count">
        <p>
          {matching.length + mg.length} guides · Browse by subject, at your own
          pace.
        </p>
        <button
          className="p-text-link"
          onClick={() => setP({ kit: useKitValue(p) })}
        >
          Clear filters
        </button>
      </div>
      {mg.length > 0 && (
        <div className="p-measure-guides">
          {mg.map((g) => (
            <PLink
              className="p-surface p-mini-guide"
              key={g.slug}
              to={"/learn/" + g.slug}
            >
              <BookOpen size={22} />
              <Label>{g.topic}</Label>
              <h3>{g.title}</h3>
              <span className="p-small">
                Measurement explainer · Sources included
              </span>
            </PLink>
          ))}
        </div>
      )}
      <div className="p-card-grid">
        {matching.map((a) => (
          <ArticleCard key={a.slug} article={a} />
        ))}
      </div>
      {!matching.length && !mg.length && (
        <div className="p-empty">
          <h2>A different question?</h2>
          <p>
            No guide matches these filters. Try a broader term or clear the
            filters.
          </p>
        </div>
      )}
      <div className="p-note">
        Written for education, with source links. Source checking is separate
        from clinical review.
      </div>
    </div>
  );
}
function useKitValue(p: URLSearchParams) {
  return p.get("kit") || "coast";
}
function Guide() {
  const { slug } = useParams();
  const a = articles.find((a) => a.slug === slug),
    mg = measurementGuides.find((v) => v.slug === slug);
  if (mg) return <MeasurementGuide guide={mg} />;
  if (!a) return <Missing />;
  const headings = a.blocks.filter((b) => b.type === "h2" && b.id);
  const sources = Array.from(
    new Map(
      a.blocks.flatMap((b) => b.links || []).map((s) => [s.href, s]),
    ).values(),
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[{ label: "Learn", to: "/learn" }, { label: topicFor(a.slug) }]}
      />
      <div className="p-guide-title">
        <Label>
          {topicFor(a.slug)} · {a.minutes} minute read
        </Label>
        <h1>{a.title.replace("DEXA", "DXA")}</h1>
        <p>{a.deck.replaceAll("DEXA", "DXA")}</p>
        <div className="p-guide-byline">
          Panacea editorial demonstration · Updated{" "}
          {a.sourceChecked || "December 6, 2026"}
          <br />
          Educational content · No clinical review
        </div>
      </div>
      <img
        className="p-guide-cover"
        src={asset(a.image)}
        alt={a.alt}
        width="1200"
        height="600"
      />
      <div className="p-reading-layout">
        <aside>
          <Label>In this guide</Label>
          <nav aria-label="Article sections">
            {headings.map((h) => (
              <a key={h.id} href={"#" + h.id}>
                {h.text}
              </a>
            ))}
            <a href="#sources">Sources & limitations</a>
          </nav>
        </aside>
        <article className="p-prose">
          {a.blocks.map((b, i) => {
            const text = b.text?.replaceAll("DEXA", "DXA");
            return (
              <div key={i}>
                {b.type === "h2" ? (
                  <h2 id={b.id}>{text}</h2>
                ) : b.type === "h3" ? (
                  <h3 id={b.id}>{text}</h3>
                ) : b.type === "list" ? (
                  <ul>
                    {b.items?.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                ) : b.type === "callout" || b.type === "quote" ? (
                  <blockquote>{text}</blockquote>
                ) : b.type === "image" ? (
                  <img src={asset(b.image || a.image)} alt={b.alt || a.alt} />
                ) : b.type === "table" ? (
                  <div className="p-table-wrap">
                    <table>
                      <tbody>
                        {b.rows?.map((r, j) => (
                          <tr key={j}>
                            {r.map((c, k) => (
                              <td key={k}>{c}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>{text}</p>
                )}
                {b.links && (
                  <div className="p-source-inline">
                    {b.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {l.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <section id="sources">
            <h2>Sources & limitations</h2>
            <p>
              These sources support the explanations beside them. They do not
              establish the effectiveness of Panacea. This demonstration has not
              received clinical review.
            </p>
            {sources.map((s) => (
              <p key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </p>
            ))}
          </section>
          <div className="p-next">
            <Label>A useful next step</Label>
            <h3>
              {a.slug === "numeri-narrant"
                ? "See what a sample DXA report contains"
                : a.slug === "inter-omnia"
                  ? "Put a blood result in context"
                  : "Continue with a related question"}
            </h3>
            <ButtonLink
              to={
                a.slug === "numeri-narrant"
                  ? "/my-health/dexa"
                  : a.slug === "inter-omnia"
                    ? "/my-health/blood-tests"
                    : "/learn?topic=" + encodeURIComponent(topicFor(a.slug))
              }
            >
              {a.slug === "numeri-narrant"
                ? "View sample DXA results"
                : a.slug === "inter-omnia"
                  ? "View sample blood biomarkers"
                  : "Explore " + topicFor(a.slug).toLowerCase()}
            </ButtonLink>
          </div>
        </article>
      </div>
    </div>
  );
}
function MeasurementGuide({
  guide: g,
}: {
  guide: (typeof measurementGuides)[number];
}) {
  const list = measures.filter((m) => g.ids.includes(m.id));
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[{ label: "Learn", to: "/learn" }, { label: g.topic }]}
      />
      <div className="p-guide-title">
        <Label>Measurement explainer</Label>
        <h1>{g.title}</h1>
        <p>
          A number is a starting point for understanding, with the method,
          timing, and wider picture kept in view.
        </p>
        <div className="p-guide-byline">
          Panacea educational demonstration · Sources checked December 11, 2026
          · No clinical review
        </div>
      </div>
      <div className="p-reading-layout">
        <aside>
          <Label>In this explainer</Label>
          <nav aria-label="Explainer sections">
            {list.map((m) => (
              <a key={m.id} href={"#" + m.id}>
                {m.name}
              </a>
            ))}
            <a href="#questions">Questions to bring</a>
          </nav>
        </aside>
        <article className="p-prose">
          {list.map((m) => (
            <section id={m.id} key={m.id}>
              <h2>{m.name}</h2>
              <p>{m.definition}</p>
              <h3>What the result cannot tell you</h3>
              <p>{m.limits}</p>
              <p>
                Read the value, unit, collection date, and method together. A
                change between two tests may reflect a real change, measurement
                variation, or different collection conditions. A personal trend
                is most useful when the measurements are comparable.
              </p>
              <p>
                Laboratory reference intervals, screening thresholds, and
                population percentiles answer different questions. None is
                automatically your treatment goal. This prototype shows missing
                comparison data openly rather than estimating an unsupported
                demographic percentile.
              </p>
              {glucoseContext(m.id, m.values[2]) && (
                <blockquote>
                  {glucoseContext(m.id, m.values[2])} These thresholds are for
                  screening in nonpregnant people. Method, clinical indication
                  and confirmation matter.
                </blockquote>
              )}
              <a
                className="p-text-link"
                href={m.source}
                target="_blank"
                rel="noreferrer"
              >
                {m.sourceName}
              </a>
            </section>
          ))}
          <section id="questions">
            <h2>Questions to bring to a clinician</h2>
            <ul>
              <li>
                Is this measurement the right one for the question I am asking?
              </li>
              <li>
                Are the collection conditions and method comparable to my
                earlier results?
              </li>
              <li>
                What other parts of my history change how you interpret this?
              </li>
              <li>Is follow-up appropriate, and what would it help clarify?</li>
            </ul>
            <p>
              Sources were checked for these explanations on December 11, 2026.
              The synthetic values are separate from the published guidance. No
              clinical reviewer or individual care recommendation is implied.
            </p>
          </section>
          <div className="p-next">
            <Label>See it in context</Label>
            <h3>Explore a fictional report.</h3>
            <ButtonLink
              to={"/my-health/" + list[0].kind + "?metric=" + list[0].id}
            >
              View sample{" "}
              {list[0].kind === "vo2-max"
                ? "fitness results"
                : "blood biomarkers"}
            </ButtonLink>
          </div>
        </article>
      </div>
    </div>
  );
}
function Glossary() {
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[{ label: "Learn", to: "/learn" }, { label: "Glossary" }]}
      />
      <Intro
        eyebrow="Plain-language glossary"
        title="A little clarity, close at hand."
        description="Useful definitions for the measurements you will meet in My Health."
      />
      <div className="p-glossary">
        {measures.map((m) => (
          <article key={m.id} className="p-surface">
            <h2>{m.name}</h2>
            <p>{m.definition}</p>
            <PLink
              className="p-text-link"
              to={"/my-health/" + m.kind + "?metric=" + m.id}
            >
              View this sample measurement
            </PLink>
          </article>
        ))}
      </div>
    </div>
  );
}
function SampleNote() {
  return (
    <div className="p-sample-note">
      <UserRound size={16} />
      <span>Fictional sample profile · Explore freely. No account needed.</span>
      <PLink to="/my-health/profile">Edit profile</PLink>
    </div>
  );
}
const kindNames: Record<Kind, string> = {
  "blood-tests": "Blood biomarkers",
  dexa: "DXA & body composition",
  "vo2-max": "Cardiorespiratory fitness",
};
function Health() {
  const { profile, reports, setReports, setProfile, setDraft } = useApp();
  const age = ageAt(profile.birthdate, "2026-12-11");
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "My Health" }]} />
      <SampleNote />
      <Intro
        eyebrow="My Health"
        title={`A little more context, ${profile.name}.`}
        description={`${age === null ? "Age unknown" : age + " years"} · ${profile.location || "Location not provided"}. Your sample measurements, with room for the details that matter.`}
        action={
          <ButtonLink secondary to="/my-health/import">
            <Upload size={17} />
            Import a sample report
          </ButtonLink>
        }
      />
      <div className="p-health-banner">
        <div>
          <Label>Your bigger picture</Label>
          <h2>
            More than a collection
            <br />
            of numbers.
          </h2>
          <p>
            Understand what was measured, how it has changed, and what to ask
            next. No overall score. No invented targets.
          </p>
        </div>
        <img
          src={asset("coast")}
          alt="Quiet ocean water and a soft horizon"
          width="800"
          height="500"
        />
      </div>
      <div className="p-health-cards">
        {(
          [
            {
              kind: "blood-tests",
              label: "6 measurements",
              value: "118",
              unit: "mg/dL",
              name: "LDL cholesterol",
              icon: Activity,
            },
            {
              kind: "dexa",
              label: "Composition & spine density",
              value: "40.9",
              unit: "kg",
              name: "Lean soft-tissue mass",
              icon: UserRound,
            },
            {
              kind: "vo2-max",
              label: "Measured treadmill CPET",
              value: "31.1",
              unit: "mL/kg/min",
              name: "VO₂peak",
              icon: Heart,
            },
          ] as const
        ).map((c) => {
          const imported = reports.filter((r) => r.type === c.kind).at(-1);
          return (
            <PLink
              className="p-surface p-health-card"
              to={
                "/my-health/" +
                c.kind +
                (imported ? "?date=" + imported.date : "")
              }
              key={c.kind}
            >
              <div className="p-section-row">
                <c.icon strokeWidth={1.4} size={24} />
                <Label>{imported ? "Report added" : c.label}</Label>
              </div>
              <h2>{kindNames[c.kind]}</h2>
              {imported ? (
                <>
                  <p className="p-result-number">
                    {imported.rows.filter((r) => !r.excluded).length}
                    <small> imported measurements</small>
                  </p>
                  <p>
                    {displayDate(imported.date)} · {imported.source}
                  </p>
                </>
              ) : (
                <>
                  <p className="p-result-number">
                    {c.value}
                    <small>{c.unit}</small>
                  </p>
                  <p>{c.name} · Dec 3, 2026</p>
                </>
              )}
              <span className="p-text-link">
                Open {kindNames[c.kind].toLowerCase()}
              </span>
            </PLink>
          );
        })}
      </div>
      <section className="p-context-banner">
        <BookOpen size={26} />
        <div>
          <h3>Start with a good question.</h3>
          <p>
            What does “in range” mean? Why might the same test give different
            results?
          </p>
        </div>
        <PLink className="p-text-link" to="/learn/inter-omnia">
          Understand a flagged result
        </PLink>
      </section>
      <details className="p-data-details">
        <summary>Demo data & reset</summary>
        <p>
          Your fictional profile and report imports remain in this browser tab’s
          session storage. They are not uploaded to a health record system.
          Appearance and saved-item preferences are stored separately. Use
          synthetic reports only.
        </p>
        <button
          className="p-button p-secondary"
          onClick={() => {
            setReports([]);
            setProfile(initialProfile);
            setDraft(null);
          }}
        >
          Reset sample health data
        </button>
      </details>
    </div>
  );
}
function Trend({
  measure: m,
  points,
}: {
  measure: Measure;
  points: { date: string; value: number }[];
}) {
  const lo = Math.min(...points.map((p) => p.value)),
    hi = Math.max(...points.map((p) => p.value)),
    pad = Math.max((hi - lo) * 0.5, Math.abs(hi) * 0.04, 0.1);
  const bottom = lo - pad,
    top = hi + pad;
  const x = (i: number) =>
      points.length === 1 ? 300 : 65 + (i * 490) / (points.length - 1),
    y = (v: number) => 185 - ((v - bottom) / (top - bottom)) * 145;
  return (
    <div className="p-trend">
      <div className="p-section-row">
        <h3>
          {points.length === 1
            ? "Imported measurement"
            : "Your measurements over time"}
        </h3>
        <span className="p-small">{m.unit}</span>
      </div>
      <svg
        viewBox="0 0 610 240"
        role="img"
        aria-label={`${m.name} in ${m.unit}. ${points.map((p) => `${displayDate(p.date)}: ${p.value}`).join(". ")}`}
      >
        {[0, 1, 2].map((i) => {
          const v = bottom + ((top - bottom) * i) / 2;
          return (
            <g key={i}>
              <line
                x1="60"
                x2="565"
                y1={y(v)}
                y2={y(v)}
                className="p-chart-grid"
              />
              <text x="4" y={y(v) + 4}>
                {v.toFixed(m.precision ?? 0)}
              </text>
            </g>
          );
        })}
        {points.length > 1 && (
          <path
            d={"M" + points.map((p, i) => `${x(i)} ${y(p.value)}`).join(" L")}
            className="p-chart-line"
          />
        )}
        {points.map((p, i) => (
          <g key={p.date}>
            <circle cx={x(i)} cy={y(p.value)} r="5" className="p-chart-point" />
            <text
              x={x(i)}
              y={y(p.value) - 13}
              textAnchor="middle"
              className="p-chart-value"
            >
              {p.value.toFixed(m.precision ?? 0)}
            </text>
            <text x={x(i)} y="224" textAnchor="middle">
              {new Date(p.date + "T12:00:00").toLocaleDateString("en-US", {
                month: "short",
                year: "2-digit",
              })}
            </text>
          </g>
        ))}
      </svg>
      <details>
        <summary>View measurements as a table</summary>
        <table>
          <caption>
            {m.name} · {m.unit}
          </caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.date}>
                <td>{displayDate(p.date)}</td>
                <td>
                  {p.value.toFixed(m.precision ?? 0)} {m.unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
function Results() {
  const { type } = useParams(),
    { profile, reports } = useApp();
  const [p, setP] = useSearchParams();
  const [explain, setExplain] = useState(false);
  if (!["blood-tests", "dexa", "vo2-max"].includes(type || ""))
    return <Missing />;
  const kind = type as Kind;
  const dateList = Array.from(
    new Set([
      ...dates,
      ...reports.filter((r) => r.type === kind).map((r) => r.date),
    ]),
  ).sort();
  const date = dateList.includes(p.get("date") || "")
    ? p.get("date")!
    : dateList.at(-1)!;
  const imported = reports
    .filter((r) => r.type === kind && r.date === date)
    .at(-1);
  const all = measures.filter(
    (m) =>
      m.kind === kind &&
      (!imported || imported.rows.some((r) => !r.excluded && r.id === m.id)),
  );
  const m = all.find((m) => m.id === p.get("metric")) || all[0];
  const di = dates.indexOf(date);
  const val = imported
    ? Number(imported.rows.find((r) => r.id === m.id && !r.excluded)!.value)
    : m.values[di];
  const source =
    imported?.source || "Panacea fictional sample laboratory / assessment";
  const method = imported?.method || m.method;
  const precision = imported
    ? Math.min(8, (String(val).split(".")[1] || "").length)
    : (m.precision ?? 0);
  const points = imported
    ? [{ date, value: val }]
    : dates.map((date, i) => ({ date, value: m.values[i] }));
  const age = ageAt(profile.birthdate, date);
  const clinical = glucoseContext(m.id, val);
  function update(key: string, value: string) {
    const next = new URLSearchParams(p);
    next.set(key, value);
    setP(next, { preventScrollReset: true });
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "My Health", to: "/my-health" },
          { label: kindNames[kind] },
        ]}
      />
      <SampleNote />
      <Intro
        eyebrow={
          kind === "blood-tests"
            ? "Your sample blood-test report"
            : kind === "dexa"
              ? "Your sample imaging report"
              : "Your sample exercise-test report"
        }
        title={kindNames[kind]}
        description={
          kind === "blood-tests"
            ? "A clear view of what was measured, with interpretation kept in context."
            : kind === "dexa"
              ? "Body composition and site-specific bone density answer different questions."
              : "Measured oxygen consumption, with the test method kept in view."
        }
        action={
          <label className="p-field">
            Report date
            <select
              aria-label="Report date"
              value={date}
              onChange={(e) => update("date", e.target.value)}
            >
              {[...dateList].reverse().map((d) => (
                <option key={d} value={d}>
                  {displayDate(d)}
                </option>
              ))}
            </select>
          </label>
        }
      />
      <div className="p-report-layout">
        <aside className="p-measure-list">
          <Label>
            {kind === "blood-tests" ? "Blood biomarkers" : "Measurements"}
          </Label>
          {all.map((v) => (
            <button
              key={v.id}
              aria-pressed={m.id === v.id}
              onClick={() => update("metric", v.id)}
            >
              <span>
                <strong>{v.name}</strong>
                <small>{v.group}</small>
              </span>
              <span>
                {imported
                  ? String(
                      Number(
                        imported.rows.find((r) => r.id === v.id && !r.excluded)!
                          .value,
                      ),
                    )
                  : v.values[di].toFixed(v.precision ?? 0)}
                <small>{v.unit}</small>
              </span>
            </button>
          ))}
        </aside>
        <div className="p-result-body">
          <section className="p-surface p-measure-panel">
            <div className="p-section-row">
              <Label>{m.group}</Label>
              <span className="p-tag">
                {imported ? "Imported demo data" : "Synthetic result"}
              </span>
            </div>
            <h2>{m.name}</h2>
            <div className="p-result-number">
              {val.toFixed(precision)}
              <small>{m.unit}</small>
            </div>
            <p>{m.definition}</p>
            <button
              className="p-text-link p-explain"
              onClick={() => setExplain(true)}
            >
              What does this mean?
            </button>
            <div className="p-result-provenance">
              <span>
                {displayDate(date)} · Age at measurement:{" "}
                {age === null ? "unknown" : age}
              </span>
              <span>Source: {source}</span>
              <span>Method: {method}</span>
            </div>
            <Trend measure={{ ...m, precision }} points={points} />
            {imported && (
              <p className="p-small">
                The imported result is shown separately. Method comparability to
                the sample history has not been verified, so no connecting trend
                line is drawn.
              </p>
            )}
          </section>
          <section className="p-context-grid">
            <article className="p-surface">
              <Label>Applicable reference</Label>
              <h3>
                {clinical
                  ? "Clinical screening threshold"
                  : kind === "blood-tests"
                    ? "Report reference interval"
                    : "Report reference context"}
              </h3>
              <p>
                {clinical ||
                  (kind === "blood-tests"
                    ? "No laboratory reference interval was supplied for this measurement. No substitute “optimal” range is assigned."
                    : kind === "dexa"
                      ? "The source report’s reference database is not specified in this demo. T-scores and Z-scores are preserved as reported; no diagnostic category is calculated."
                      : "No compatible test-specific reference data are supplied here. No percentile or fitness category is assigned.")}
              </p>
              {clinical && (
                <p className="p-small">
                  NIDDK/ADA thresholds for nonpregnant screening. A screening
                  threshold is separate from a personal treatment goal.
                  Confirmation may be needed.
                </p>
              )}
            </article>
            <article className="p-surface">
              <Label>Population context</Label>
              <h3>A comparison worth trusting.</h3>
              <p>
                No compatible, verified population comparison is implemented for
                this result. No age-, sex-, or ancestry-specific percentile is
                estimated.
              </p>
              <p className="p-small">
                A population median would describe a group. It would not
                establish your personal goal.
              </p>
            </article>
          </section>
          <section className="p-personal-context">
            <Label>What matters for {profile.name}</Label>
            <h3>The details around the number.</h3>
            <p>{m.limits}</p>
            {kind === "dexa" && ["tscore", "zscore", "bmd"].includes(m.id) && (
              <p>
                Reported menopause context: {profile.menopause.toLowerCase()}.{" "}
                {profile.menopause === "Postmenopausal"
                  ? "ISCD generally prefers T-scores in postmenopausal women. This demo still leaves diagnosis to a clinician."
                  : "A diagnostic T-score classification is not applied. Z-scores are generally preferred before menopause; applicability requires the clinical context."}
              </p>
            )}
            <p>
              {profile.medicines === "Unknown"
                ? "Medicine and supplement history is unknown."
                : `Reported medicines and supplements: ${profile.medicines}. Review their relevance with a clinician.`}{" "}
              {profile.family === "Unknown"
                ? "Relevant family history is also unknown."
                : ""}
            </p>
            <p className="p-small">
              Age at this measurement: {age ?? "unknown"}. Profile details
              inform these explanations; they do not alter the recorded value or
              create an adjusted threshold.
            </p>
            <div className="p-question">
              <strong>A question to bring</strong>
              <p>
                “What other information would help us interpret this result, and
                is there a reason to repeat or follow up on it?”
              </p>
            </div>
            <div className="p-actions">
              <PLink
                className="p-text-link"
                to={
                  kind === "vo2-max"
                    ? "/learn/vo2-peak"
                    : kind === "dexa"
                      ? "/learn/numeri-narrant"
                      : m.group === "Glucose regulation"
                        ? "/learn/a1c-and-glucose"
                        : "/learn/ldl-cholesterol"
                }
              >
                Read the related explainer
              </PLink>
              <PLink
                className="p-text-link"
                to={
                  "/find-care?type=" +
                  encodeURIComponent(
                    kind === "vo2-max" ? "Physical therapy" : "Primary care",
                  )
                }
              >
                Find relevant care
              </PLink>
            </div>
          </section>
        </div>
      </div>
      {explain && (
        <Modal title={m.name} close={() => setExplain(false)}>
          <Label>In plain language</Label>
          <p>{m.definition}</p>
          <h3>Keep in mind</h3>
          <p>{m.limits}</p>
          <h3>About your reference</h3>
          <p>
            {clinical ||
              "No report-specific reference interval is available here. An in-range value cannot guarantee good health, and an out-of-range result does not alone establish a diagnosis."}
          </p>
          <a
            className="p-text-link"
            href={m.source}
            target="_blank"
            rel="noreferrer"
          >
            {m.sourceName}
          </a>
          <p className="p-small">
            Source checked December 11, 2026. Educational content; no clinical
            review.
          </p>
        </Modal>
      )}
    </div>
  );
}
function ProfilePage() {
  const { profile, setProfile } = useApp();
  const [status, setStatus] = useState("");
  function field(
    key: keyof Profile,
    label: string,
    help?: string,
    options?: string[],
  ) {
    return (
      <label className="p-field">
        {label}
        {options ? (
          <select
            value={profile[key]}
            onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
          >
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input
            value={profile[key]}
            type={key === "birthdate" ? "date" : "text"}
            max={key === "birthdate" ? "2026-12-11" : undefined}
            maxLength={250}
            onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
          />
        )}{" "}
        {help && <small>{help}</small>}
      </label>
    );
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "My Health", to: "/my-health" },
          { label: "Sample profile" },
        ]}
      />
      <Intro
        eyebrow="Fictional sample profile"
        title="A little about Jo Ann."
        description="Explore how context can make a result more useful. Use fictional information only; fields are saved in this tab’s session."
      />
      <form
        className="p-profile"
        onSubmit={(e) => {
          e.preventDefault();
          setStatus("Sample profile saved in this browser tab.");
        }}
      >
        <section className="p-surface">
          <h2>The basics</h2>
          <div className="p-form-grid">
            {field("name", "Sample name")}
            {field(
              "birthdate",
              "Date of birth",
              "Used to show age at each measurement; no demographic risk score is calculated.",
            )}
            {field(
              "location",
              "Location",
              "Helps you choose a care or food search location.",
            )}
            {field(
              "goals",
              "What would you like to keep doing?",
              "For reflection and choosing education, not for laboratory thresholds.",
            )}
          </div>
        </section>
        <details className="p-surface" open>
          <summary>Context for particular measurements</summary>
          <p>
            These optional details help frame questions. Unknown is a useful
            answer. No result is recalculated from ancestry or gender.
          </p>
          <div className="p-form-grid">
            {field(
              "sex",
              "Sex information for reference methods",
              "Separate from gender identity; no sex-specific equation is implemented.",
              ["Unknown", "Female", "Male", "Intersex", "Prefer not to say"],
            )}
            {field(
              "menopause",
              "Menopausal context",
              "May affect which bone-density reference is appropriate. Age alone does not establish it.",
              [
                "Unknown",
                "Premenopausal",
                "Perimenopausal",
                "Postmenopausal",
                "Not applicable",
                "Prefer not to say",
              ],
            )}
            {field(
              "ancestry",
              "Self-described ancestry (optional)",
              "No ancestry-matched comparison is implemented. Leave blank or enter “prefer not to say”.",
            )}
            {field(
              "diagnoses",
              "Relevant diagnoses",
              "Context only; no automated clinical conclusions.",
            )}
            {field(
              "medicines",
              "Medicines & supplements",
              "Shown beside results as information to review with a professional.",
            )}
            {field("family", "Relevant family history")}
            {field(
              "smoking",
              "Smoking status",
              "A potential clinical consideration; no risk equation is run.",
              ["Unknown", "Never", "Former", "Current", "Prefer not to say"],
            )}
            {field(
              "bp",
              "Blood pressure & date",
              "Example: 118/76 mmHg, Dec 3, 2026. Not used in a calculation.",
            )}
            {field(
              "height",
              "Height & unit",
              "Context only; no derived calculation.",
            )}
            {field(
              "weight",
              "Weight & unit",
              "Context only; a reported VO₂peak is not recalculated.",
            )}
          </div>
        </details>
        <details className="p-surface">
          <summary>Your everyday life & discovery preferences</summary>
          <div className="p-form-grid">
            {field(
              "diet",
              "Food preference",
              "Used to start the food directory filter.",
              ["No preference", "Vegetarian options", "Produce & pantry"],
            )}
            {field(
              "allergies",
              "Food allergies",
              "Appears as a reminder in food discovery. Listings cannot guarantee allergen safety.",
            )}
            {field(
              "activity",
              "Activity & movement",
              "For reflection; does not change a threshold.",
            )}
            {field("sleep", "Sleep", "For reflection; no score or diagnosis.")}
            {field(
              "insurance",
              "Exact insurance plan & network",
              "Displayed on care details for confirmation. No network-match claims are made.",
            )}
          </div>
        </details>
        <div className="p-actions">
          <button className="p-button" type="submit">
            Save sample profile
          </button>
          <ButtonLink secondary to="/my-health">
            Return to My Health
          </ButtonLink>
          <span role="status">{status}</span>
        </div>
      </form>
    </div>
  );
}
function ImportPage() {
  const { draft, setDraft, reports, setReports, kit } = useApp();
  const [error, setError] = useState(""),
    [filename, setFilename] = useState(""),
    [kind, setKind] = useState<Kind>("blood-tests");
  const navigate = useNavigate();
  const errors = draft ? reportErrors(draft) : [];
  async function readFile(file: File | undefined) {
    setError("");
    setDraft(null);
    if (!file) return;
    setFilename(file.name);
    if (!file.name.toLowerCase().endsWith(".json")) {
      setError(
        "This prototype reads structured JSON only. PDF and image extraction are not implemented. Your selected file was not converted into sample data.",
      );
      return;
    }
    if (file.size > 1000000) {
      setError("Choose a JSON file under 1 MB.");
      return;
    }
    try {
      setDraft(parseReport(await file.text()));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function confirm() {
    if (!draft) return;
    try {
      const verified = parseReport(JSON.stringify(draft));
      verified.rows = draft.rows.filter((v) => !v.excluded);
      const errors = reportErrors(verified);
      if (errors.length) throw new Error(errors[0]);
      setReports([
        ...reports.filter(
          (r) => !(r.date === verified.date && r.type === verified.type),
        ),
        verified,
      ]);
      setDraft(null);
      navigate(
        `/v2/my-health/${verified.type}?date=${verified.date}&kit=${kit}`,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "My Health", to: "/my-health" },
          { label: "Import report" },
        ]}
      />
      <Intro
        eyebrow="Bring the details together"
        title="A report, reviewed by you."
        description="Choose a fictional structured report, check its measurements, then add it to the sample dashboard."
      />
      <div className="p-import-layout">
        <div>
          <section className="p-surface p-upload">
            <Upload size={30} strokeWidth={1.3} />
            <h2>Choose a report</h2>
            <p>
              JSON reports, up to 1 MB. Blood biomarkers, DXA, and fitness
              results are supported.
            </p>
            <label className="p-button p-file-input">
              Choose JSON file
              <input
                type="file"
                accept=".json,application/json"
                aria-label="Choose JSON report"
                onChange={(e) => readFile(e.target.files?.[0])}
              />
            </label>
            {filename && <p className="p-small">Selected: {filename}</p>}
            <p className="p-small">
              Files are read in this browser. Demo data stays in this tab’s
              session storage. Nothing is uploaded to a clinical system or
              analytics. Use synthetic data only. PDF and image extraction are
              not available.
            </p>
          </section>
          <section className="p-surface p-sample-import">
            <h3>Try a supplied sample</h3>
            <label className="p-field">
              Report type
              <select
                aria-label="Sample report type"
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
              >
                {Object.entries(kindNames).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <div className="p-actions">
              <button
                className="p-button p-secondary"
                onClick={() => {
                  setError("");
                  setFilename("Supplied fictional sample");
                  setDraft(sampleReport(kind));
                }}
              >
                Review sample report
              </button>
              <button
                className="p-text-link"
                onClick={() => {
                  setError("");
                  setFilename("Manual entry");
                  setDraft({
                    ...sampleReport(kind),
                    source: "Manually entered fictional report",
                    method: "Unknown — manually entered fictional result",
                    rows: [
                      {
                        id: measures.find((m) => m.kind === kind)!.id,
                        value: "",
                        unit: "",
                      },
                    ],
                  });
                }}
              >
                Enter a result manually
              </button>
            </div>
            <a
              className="p-text-link"
              href={import.meta.env.BASE_URL + "reports/" + kind + ".json"}
              download
            >
              Download the JSON format example
            </a>
          </section>
        </div>
        <div>
          {error && (
            <div className="p-error" role="alert">
              {error}
            </div>
          )}
          {!draft ? (
            <div className="p-empty">
              <Label>Next: review & confirm</Label>
              <h2>
                No surprises.
                <br />
                Check every detail.
              </h2>
              <p>
                Your selected report will appear here. You can correct units,
                identify a measurement, or exclude a row before adding it.
              </p>
            </div>
          ) : (
            <section className="p-surface p-import-review">
              <Label>Review recognized fields</Label>
              <h2>{kindNames[draft.type]}</h2>
              <p className="p-small">
                The selected file’s own values appear below. Confirm units
                against the original; changing a unit label does not convert a
                result.
              </p>
              <div className="p-form-grid">
                <label className="p-field">
                  Report date
                  <input
                    type="date"
                    aria-label="Import report date"
                    value={draft.date}
                    onChange={(e) =>
                      setDraft({ ...draft, date: e.target.value })
                    }
                  />
                </label>
                <label className="p-field">
                  Report source
                  <input
                    aria-label="Report source"
                    value={draft.source}
                    onChange={(e) =>
                      setDraft({ ...draft, source: e.target.value })
                    }
                  />
                </label>
                <label className="p-field p-full">
                  Method
                  <input
                    aria-label="Report method"
                    value={draft.method}
                    onChange={(e) =>
                      setDraft({ ...draft, method: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="p-import-rows">
                {draft.rows.map((r, i) => {
                  const update = (key: string, v: string | boolean) =>
                    setDraft({
                      ...draft,
                      rows: draft.rows.map((row, j) =>
                        i === j ? { ...row, [key]: v } : row,
                      ),
                    });
                  return (
                    <div
                      key={i}
                      className={
                        "p-import-row" + (r.excluded ? " p-excluded" : "")
                      }
                    >
                      <label className="p-field">
                        Measurement
                        <select
                          aria-label={"Measurement " + (i + 1)}
                          value={r.id}
                          onChange={(e) => update("id", e.target.value)}
                        >
                          <option value="">
                            Unrecognized · select a measurement
                          </option>
                          {!measures.some(
                            (m) => m.id === r.id && m.kind === draft.type,
                          ) &&
                            r.id && (
                              <option value={r.id}>Unrecognized: {r.id}</option>
                            )}
                          {measures
                            .filter((m) => m.kind === draft.type)
                            .map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name}
                              </option>
                            ))}
                        </select>
                      </label>
                      <div className="p-form-grid">
                        <label className="p-field">
                          Result
                          <input
                            aria-label={"Result " + (i + 1)}
                            inputMode="decimal"
                            value={r.value}
                            onChange={(e) => update("value", e.target.value)}
                          />
                        </label>
                        <label className="p-field">
                          Unit
                          <input
                            aria-label={"Unit " + (i + 1)}
                            value={r.unit}
                            onChange={(e) => update("unit", e.target.value)}
                          />
                        </label>
                      </div>
                      <label className="p-checkbox">
                        <input
                          type="checkbox"
                          checked={!!r.excluded}
                          onChange={(e) => update("excluded", e.target.checked)}
                        />
                        Exclude this row
                      </label>
                      {rowError(r, draft.type) && (
                        <p className="p-error-text">
                          {rowError(r, draft.type)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              {errors.length > 0 && (
                <p className="p-error-text" role="status">
                  Resolve {errors.length} issue{errors.length === 1 ? "" : "s"}{" "}
                  before confirming. {errors[0]}
                </p>
              )}
              <div className="p-actions">
                <button
                  className="p-button"
                  disabled={errors.length > 0}
                  onClick={confirm}
                >
                  Confirm import
                </button>
                <button
                  className="p-text-link"
                  onClick={() => {
                    setDraft(null);
                    setFilename("");
                    setError("");
                  }}
                >
                  Discard draft
                </button>
              </div>
              <p className="p-small">
                An import with the same date and assessment type replaces that
                earlier demo import. Sample history stays available. Reset or
                remove imports below.
              </p>
            </section>
          )}
        </div>
      </div>
      {reports.length > 0 && (
        <section className="p-surface p-section">
          <h2>Imported reports</h2>
          {reports.map((r, i) => (
            <div className="p-section-row p-imported-record" key={i}>
              <p>
                {kindNames[r.type]} · {displayDate(r.date)} · {r.source}
              </p>
              <button
                className="p-text-link"
                onClick={() => setReports(reports.filter((_, j) => i !== j))}
              >
                Remove report
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
function Care() {
  const { saved, profile } = useApp();
  const [p, setP] = useSearchParams();
  const type = p.get("type") || "All types",
    place = p.get("place") || "All locations",
    format = p.get("format") || "Any visit format",
    patients = p.get("patients") || "Any new-patient status",
    insurance = p.get("insurance") || "Any insurance status";
  function filter(k: string, v: string) {
    const n = new URLSearchParams(p);
    n.set(k, v);
    setP(n, { replace: true, preventScrollReset: true });
  }
  const records = providerRecords.filter(
    (r) =>
      (type === "All types" || r.type === type) &&
      (place === "All locations" || r.place === place) &&
      (format === "Any visit format" || r.format.includes(format)) &&
      (patients === "Any new-patient status" || r.patients === patients) &&
      (insurance === "Any insurance status" || r.network === insurance) &&
      (!p.get("saved") || saved.includes("care:" + r.id)),
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Find Care" }]} />
      <Intro
        eyebrow="Find Care · Vermont sample directory"
        title="Good care starts with a good fit."
        description="Compare the practical details. Keep a shortlist. Know what to ask before taking the next step."
      />
      <div className="p-directory-callout">
        <MapPin size={22} />
        <p>
          All listings are fictional and demonstrate care discovery around
          Burlington, Vermont. Your profile location:{" "}
          {profile.location || "not provided"}. No live appointment or
          plan-network matching is connected.
        </p>
      </div>
      <div className="p-directory-layout">
        <aside className="p-filter-panel">
          <div className="p-section-row">
            <h2>Find your fit</h2>
            <SlidersHorizontal size={20} />
          </div>
          {[
            {
              key: "type",
              label: "Type of care",
              value: type,
              options: ["All types", "Primary care", "Physical therapy"],
            },
            {
              key: "place",
              label: "Location",
              value: place,
              options: ["All locations", "Burlington", "South Burlington"],
            },
            {
              key: "format",
              label: "Visit format",
              value: format,
              options: ["Any visit format", "In person", "video"],
            },
            {
              key: "patients",
              label: "New patients",
              value: patients,
              options: [
                "Any new-patient status",
                "Accepting inquiries",
                "Not accepting new patients",
                "Unknown",
              ],
            },
            {
              key: "insurance",
              label: "Insurance information",
              value: insurance,
              options: ["Any insurance status", "Unknown", "Not verified"],
            },
          ].map((f) => (
            <label className="p-field" key={f.key}>
              {f.label}
              <select
                aria-label={f.label}
                value={f.value}
                onChange={(e) => filter(f.key, e.target.value)}
              >
                {f.options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="p-checkbox">
            <input
              type="checkbox"
              checked={!!p.get("saved")}
              onChange={(e) => filter("saved", e.target.checked ? "1" : "")}
            />
            My saved shortlist (
            {saved.filter((v) => v.startsWith("care:")).length})
          </label>
          <button
            className="p-text-link"
            onClick={() => setP({ kit: useKitValue(p) })}
          >
            Clear filters
          </button>
        </aside>
        <div>
          <div className="p-results-count">
            <p>{records.length} sample care options</p>
          </div>
          <div className="p-directory-cards">
            {records.map((r) => (
              <ProviderCard key={r.id} record={r} />
            ))}
          </div>
          {!records.length && (
            <div className="p-empty">
              <h2>No matches in this sample.</h2>
              <p>
                Try removing a filter. The demonstration is limited to four
                fictional Vermont records.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function ProviderCard({
  record: r,
}: {
  record: (typeof providerRecords)[number];
}) {
  const { saved, toggleSave } = useApp();
  return (
    <article className="p-surface p-provider-card">
      <div className="p-provider-top">
        <div className="p-avatar" aria-hidden="true">
          {r.initials}
        </div>
        <div>
          <Label>Fictional sample</Label>
          <h2>
            <PLink to={"/find-care/" + r.id}>{r.name}</PLink>
          </h2>
          <p>
            {r.role} · {r.place}, VT
          </p>
        </div>
        <button
          className="p-icon-button"
          aria-pressed={saved.includes("care:" + r.id)}
          aria-label={
            (saved.includes("care:" + r.id) ? "Unsave " : "Save ") + r.name
          }
          onClick={() => toggleSave("care:" + r.id)}
        >
          <Bookmark
            size={20}
            fill={saved.includes("care:" + r.id) ? "currentColor" : "none"}
          />
        </button>
      </div>
      <p>{r.services}</p>
      <div className="p-provider-facts">
        <span>{r.format}</span>
        <span>New patients: {r.patients.toLowerCase()}</span>
        <span>Plan network: {r.network.toLowerCase()}</span>
      </div>
      <PLink className="p-text-link" to={"/find-care/" + r.id}>
        View {r.role.includes("practice") ? "practice" : "professional"} details
      </PLink>
    </article>
  );
}
function CareDetail() {
  const { id } = useParams(),
    r = providerRecords.find((r) => r.id === id),
    { profile, saved, toggleSave } = useApp();
  if (!r) return <Missing />;
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Find Care", to: "/find-care" },
          { label: r?.name || "" },
        ]}
      />
      <Intro
        eyebrow="Fictional sample · No live service"
        title={r.name}
        description={`${r.role} · ${r.place}, Vermont`}
        action={
          <button
            className="p-button p-secondary"
            onClick={() => toggleSave("care:" + r.id)}
          >
            <Bookmark size={18} />
            {saved.includes("care:" + r.id)
              ? "Saved to shortlist"
              : "Save to shortlist"}
          </button>
        }
      />
      <div className="p-detail-grid">
        <article className="p-surface p-prose">
          <h2>About this care option</h2>
          <p>{r.description}</p>
          <h3>Services</h3>
          <p>{r.services}</p>
          <h3>Practice & service location</h3>
          <p>
            {r.id === "mira-chen"
              ? "Birch Family Practice · South Burlington sample location"
              : r.id === "elena-rivera"
                ? "Everyday Motion · South Burlington sample location"
                : r.name + " · " + r.place + " sample location"}
            . No real street address or contact is provided for this fictional
            record.
          </p>
          <h3>Languages & visits</h3>
          <p>
            {r.languages} · {r.format}
          </p>
          <h3>New-patient status</h3>
          <p>
            {r.patients}. This is sample status, not appointment availability.
            No booking calendar is connected.
          </p>
        </article>
        <aside>
          <div className="p-surface p-prose">
            <Label>Plan details matter</Label>
            <h2>Insurance: {r.network.toLowerCase()}</h2>
            <p>
              {profile.insurance
                ? `Your entered plan: ${profile.insurance}.`
                : "No exact plan and network are entered in your sample profile."}{" "}
              An insurer name alone does not establish participation in a
              particular network.
            </p>
            <p>
              For a real practice, check the plan directory, then confirm the
              clinician, service location, and exact plan with the practice
              before care.
            </p>
            <a
              href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/find-action-plan/changing-health-insurance"
              className="p-text-link"
              target="_blank"
              rel="noreferrer"
            >
              CMS · Health insurance help
            </a>
            <p className="p-small">
              Source for this listing: Panacea synthetic fixture · Created Dec
              11, 2026 · No real-world verification.
            </p>
          </div>
          <div className="p-next">
            <Label>Your next step in this demo</Label>
            <h3>Build a care checklist.</h3>
            <ul>
              <li>Confirm your exact plan and network.</li>
              <li>Ask about referrals, fees and visit format.</li>
              <li>
                Ask whether new patients are accepted and how scheduling works.
              </li>
              <li>
                If there is a membership fee, confirm its own agreement and
                inclusions.
              </li>
            </ul>
            <PLink className="p-text-link" to="/find-care?saved=1">
              Review your saved shortlist
            </PLink>
          </div>
        </aside>
      </div>
    </div>
  );
}
function Resources() {
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Wellness Resources" }]} />
      <Intro
        eyebrow="Wellness in everyday life"
        title="Useful things, thoughtfully considered."
        description="A place for ingredient education and practical food discovery, with evidence, ingredients, and the details that matter kept separate."
      />
      <div className="p-resource-grid">
        <PLink className="p-resource-tile" to="/resources/supplements">
          <div className="p-ingredient-visual" aria-hidden="true">
            <Leaf size={100} strokeWidth={0.6} />
          </div>
          <div>
            <Label>Know what you are considering</Label>
            <h2>Supplements, understood.</h2>
            <p>
              Explore ingredients, evidence, quality checks, and questions to
              ask before choosing.
            </p>
            <span className="p-text-link">Browse ingredient education</span>
          </div>
        </PLink>
        <PLink className="p-resource-tile" to="/resources/food">
          <img
            src={asset("food")}
            alt="A colorful plate of vegetables and avocado"
            width="800"
            height="500"
          />
          <div>
            <Label>Make everyday life easier</Label>
            <h2>Food, closer to home.</h2>
            <p>
              Compare sample markets, grocers, and meal services around
              Burlington, Vermont.
            </p>
            <span className="p-text-link">Explore food resources</span>
          </div>
        </PLink>
      </div>
      <div className="p-note">
        Discovery and education only. No prescription fulfillment, product
        sales, affiliate relationships, or included membership benefits are
        represented.
      </div>
    </div>
  );
}
function SupplementIndex() {
  const [p, setP] = useSearchParams();
  const q = p.get("q") || "",
    category = p.get("category") || "All ingredients";
  const visible = supplements.filter(
    (s) =>
      (category === "All ingredients" || s.category === category) &&
      `${s.name} ${s.summary}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Wellness Resources", to: "/resources" },
          { label: "Supplements" },
        ]}
      />
      <Intro
        eyebrow="Ingredient education"
        title="Begin with understanding."
        description="What an ingredient is, what has been studied, and what to consider. These are explainers, not branded products or personal recommendations."
      />
      <div className="p-search-row">
        <label className="p-search">
          <Search size={20} />
          <input
            aria-label="Search ingredients"
            placeholder="Search ingredients or label information"
            value={q}
            onChange={(e) => {
              const n = new URLSearchParams(p);
              n.set("q", e.target.value);
              setP(n, { replace: true });
            }}
          />
        </label>
        <select
          aria-label="Ingredient category"
          value={category}
          onChange={(e) => {
            const n = new URLSearchParams(p);
            n.set("category", e.target.value);
            setP(n, { replace: true });
          }}
        >
          {[
            "All ingredients",
            "Vitamins",
            "Performance",
            "Choosing carefully",
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className="p-card-grid">
        {visible.map((s) => (
          <PLink
            to={"/resources/supplements/" + s.id}
            className="p-surface p-ingredient-card"
            key={s.id}
          >
            <div className="p-ingredient-symbol">
              <Leaf strokeWidth={1} />
            </div>
            <Label>{s.category}</Label>
            <h2>{s.name}</h2>
            <p>{s.summary}</p>
            <span className="p-text-link">Read the ingredient guide</span>
          </PLink>
        ))}
      </div>
      {!visible.length && (
        <div className="p-empty">
          <h2>No matching ingredient.</h2>
          <p>Try a broader search or another category.</p>
        </div>
      )}
      <div className="p-note">
        A quality seal is separate from evidence of benefit. Supplements do not
        receive FDA approval for safety and effectiveness before sale.{" "}
        <a
          href="https://ods.od.nih.gov/factsheets/WYNTK-Consumer/"
          target="_blank"
          rel="noreferrer"
        >
          NIH Office of Dietary Supplements
        </a>
      </div>
    </div>
  );
}
function SupplementDetail() {
  const { id } = useParams(),
    s = supplements.find((s) => s.id === id);
  if (!s) return <Missing />;
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Wellness Resources", to: "/resources" },
          { label: "Supplements", to: "/resources/supplements" },
          { label: s.name },
        ]}
      />
      <Intro
        eyebrow="Ingredient explainer · Educational demonstration"
        title={s.name}
        description={s.summary}
      />
      <div className="p-detail-grid">
        <article className="p-surface p-prose">
          <h2>What to understand</h2>
          <p>{s.details}</p>
          <h3>Evidence & applicability</h3>
          <p>
            Findings depend on the population, formulation, amount and outcome
            studied. A supplement can be appropriate for a specific indication
            without being useful for everyone. Discuss your reason for
            considering it, your current intake and your medicines with a
            qualified professional.
          </p>
          <h3>Known cautions</h3>
          <p>{s.caution}</p>
          <h3>Product details need their own check</h3>
          <p>
            No branded product is listed here. Formulation, amount per serving,
            excipients and allergens therefore are not specified. Read the
            actual product label and confirm allergen handling with its
            manufacturer. “Not listed” does not mean allergen-free.
          </p>
        </article>
        <aside className="p-surface p-prose">
          <Label>Questions before choosing</Label>
          <h2>Keep the reason clear.</h2>
          <ul>
            <li>What specific need am I trying to address?</li>
            <li>Does the evidence apply to someone like me?</li>
            <li>Could it interact with medicines or affect a test?</li>
            <li>What does any quality seal actually verify?</li>
          </ul>
          <a
            className="p-text-link"
            href={s.source}
            target="_blank"
            rel="noreferrer"
          >
            Read the NIH ingredient reference
          </a>
          <p className="p-small">
            No commercial relationship. No individual dose or treatment
            recommendation. Source links supplied; no clinical review.
          </p>
        </aside>
      </div>
    </div>
  );
}
function FoodIndex() {
  const { profile } = useApp(),
    [p, setP] = useSearchParams();
  const location = p.get("place") || "All locations",
    delivery = p.get("delivery") || "Any pickup / delivery",
    diet = p.get("diet") || profile.diet;
  function filter(k: string, v: string) {
    const n = new URLSearchParams(p);
    n.set(k, v);
    setP(n, { replace: true });
  }
  const records = foods.filter(
    (f) =>
      (location === "All locations" || f.place === location) &&
      (delivery === "Any pickup / delivery" ||
        f.delivery.toLowerCase().includes(delivery.toLowerCase())) &&
      (diet === "No preference" || f.diet === diet),
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Wellness Resources", to: "/resources" },
          { label: "Food & local resources" },
        ]}
      />
      <Intro
        eyebrow="Food & local resources · Sample directory"
        title="Everyday food. A little easier."
        description="Compare fictional Vermont markets, grocers, and meal providers by the details that make them useful."
      />
      <div className="p-search-row">
        {[
          {
            key: "place",
            label: "Food location",
            value: location,
            options: ["All locations", "Burlington", "South Burlington"],
          },
          {
            key: "delivery",
            label: "Pickup or delivery",
            value: delivery,
            options: ["Any pickup / delivery", "Pickup", "Delivery"],
          },
          {
            key: "diet",
            label: "Food preference",
            value: diet,
            options: [
              "No preference",
              "Vegetarian options",
              "Produce & pantry",
            ],
          },
        ].map((f) => (
          <label className="p-field" key={f.key}>
            {f.label}
            <select
              aria-label={f.label}
              value={f.value}
              onChange={(e) => filter(f.key, e.target.value)}
            >
              {f.options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {profile.allergies && (
        <div className="p-note">
          Your sample allergy note: {profile.allergies}. These listings have no
          verified allergen handling. Confirm ingredients and cross-contact
          directly; a dietary filter is not a safety filter.
        </div>
      )}
      <div className="p-card-grid">
        {records.map((f) => (
          <PLink
            className="p-food-card p-surface"
            key={f.id}
            to={"/resources/food/" + f.id}
          >
            <img
              src={asset(f.image)}
              alt="Illustrative lifestyle photo; not the sample business"
              width="600"
              height="400"
            />
            <div>
              <Label>Fictional {f.category.toLowerCase()}</Label>
              <h2>{f.name}</h2>
              <p>
                {f.place}, VT · {f.delivery}
              </p>
              <p>{f.summary}</p>
              <span className="p-text-link">View food resource details</span>
            </div>
          </PLink>
        ))}
      </div>
      {!records.length && (
        <div className="p-empty">
          <h2>No matches in this sample.</h2>
          <p>Choose a broader location, food preference, or delivery option.</p>
        </div>
      )}
      <p className="p-note">
        Your profile location: {profile.location || "not provided"}. This sample
        covers Burlington and South Burlington only. All businesses are
        fictional. No ordering or verified allergen information is available.
      </p>
    </div>
  );
}
function FoodDetail() {
  const { id } = useParams(),
    f = foods.find((f) => f.id === id);
  if (!f) return <Missing />;
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Wellness Resources", to: "/resources" },
          { label: "Food", to: "/resources/food" },
          { label: f.name },
        ]}
      />
      <Intro
        eyebrow="Fictional food resource · Vermont sample"
        title={f.name}
        description={f.summary}
      />
      <div className="p-detail-grid">
        <img
          className="p-detail-photo"
          src={asset(f.image)}
          alt="Illustrative food and lifestyle photography; not an actual vendor"
          width="800"
          height="650"
        />
        <article className="p-surface p-prose">
          <h2>The practical details</h2>
          <p>
            {f.category} · {f.place}, Vermont
          </p>
          <p>
            Service: {f.delivery}. Food types: {f.diet}.
          </p>
          <h3>Allergen information</h3>
          <p>{f.allergens}</p>
          <h3>What to confirm</h3>
          <p>
            For a real vendor, check the current menu or inventory, service
            area, pickup times, delivery cost, and ingredient and cross-contact
            information before choosing.
          </p>
          <p className="p-small">
            Panacea synthetic fixture · Created Dec 11, 2026 · No real-world
            verification. No contact or purchase flow exists for this fictional
            business.
          </p>
          <PLink className="p-text-link" to="/resources/food">
            Compare other food resources
          </PLink>
        </article>
      </div>
    </div>
  );
}
function Compare() {
  const { setKit, kit } = useApp();
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Appearance comparison" }]} />
      <Intro
        eyebrow="One platform. Five feelings."
        title="Find your kind of calm."
        description="The same words, results, chart scale, and photograph. Different palettes, typography, and composition."
      />
      <div className="p-comparison-grid">
        {kits.map((k) => (
          <section key={k.id} className="p-compare-tile" data-kit={k.id}>
            <div className="p-compare-heading">
              <div>
                <Label>
                  {k.id === "coast" ? "Recommended starting point" : k.mood}
                </Label>
                <h2>{k.name}</h2>
              </div>
              <button
                className="p-button p-secondary"
                aria-pressed={kit === k.id}
                onClick={() => setKit(k.id)}
              >
                {kit === k.id ? "Selected" : "Apply " + k.name}
              </button>
            </div>
            <div className="p-compare-content">
              <img
                src={asset("lake")}
                alt="The same alpine lake photograph in every style"
                width="700"
                height="450"
              />
              <div>
                <h3>A life well lived.</h3>
                <p>
                  Understand your body. Make room for the things that make life
                  feel good.
                </p>
                <button className="p-button" onClick={() => setKit(k.id)}>
                  Explore this style
                </button>
              </div>
            </div>
            <div className="p-compare-result">
              <div>
                <Label>Sample result · HbA1c</Label>
                <strong>
                  5.4 <small>%</small>
                </strong>
                <p>
                  Below the 5.7% prediabetes screening threshold. A screening
                  result is not a personal treatment target.
                </p>
              </div>
              <svg
                viewBox="0 0 220 90"
                role="img"
                aria-label="Same HbA1c trend in every kit: 5.6, 5.5, 5.4 percent. Vertical axis 5.3 to 5.7 percent."
              >
                <path d="M25 65H210M25 10V65" className="p-chart-grid" />
                <path
                  d="M40 23.75L115 37.5L190 51.25"
                  className="p-chart-line"
                />
                {[
                  [40, 23.75],
                  [115, 37.5],
                  [190, 51.25],
                ].map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="3" className="p-chart-point" />
                    <text x={x} y="83" textAnchor="middle">
                      {["Dec 25", "Jun 26", "Dec 26"][i]}
                    </text>
                  </g>
                ))}
                <text x="0" y="15">
                  5.7
                </text>
                <text x="0" y="67">
                  5.3
                </text>
              </svg>
            </div>
            <div className="p-palette">
              {k.colors.map((c) => (
                <i key={c} style={{ background: c }} />
              ))}
            </div>
            <p className="p-small">
              {k.font} · {k.composition}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
function Missing() {
  return (
    <div className="p-container p-page p-empty">
      <Label>Page not found</Label>
      <h1>A fresh starting point.</h1>
      <p>
        That page is not part of this prototype. Choose a useful place to
        continue.
      </p>
      <div className="p-actions">
        <ButtonLink to="/">Panacea home</ButtonLink>
        <ButtonLink secondary to="/learn">
          Explore the library
        </ButtonLink>
      </div>
    </div>
  );
}
