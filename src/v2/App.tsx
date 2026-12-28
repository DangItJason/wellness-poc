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
import { biomarkerLabels, v2GroupTitles } from "./labels";
import { illustrativeNote, illustrativePeer } from "./illustrativeContext";
import "./styles.css";
import "./profiles.css";
import { calories, type Dish } from "./profiles";
import { movementResources } from "./movement";
import { testingTypes, testingResources } from "./testing";
import {
  initialStack,
  stackCategories,
  stackResources,
  type StackCategory,
} from "./stack";
import "./stack.css";
import { Membership, Partners } from "../Membership";
import { reviewKey, reviewStorage } from "../review";
import {
  Header,
  Footer,
  ResultsStart,
  Saved,
  importedReportPath,
} from "../v3/Pages";
import { Home as MembershipHome } from "../v3/Home";
import {
  JourneyLink,
  RoutePosition,
  ReturnLink,
  reportNames,
  useReportOrigin,
} from "../v3/navigation";
import { v3Metadata } from "../v3/metadata";
import { PreviewSharing } from "../v3/Sharing";
import { storyExcerpt } from "../v3/prevention-stories";

function safeGet<T>(key: string, fallback: T, session = false): T {
  try {
    const value = reviewStorage(session).getItem(reviewKey(key));
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
function useStored<T>(key: string, initial: T, session = false) {
  const [value, set] = useState<T>(() => safeGet(key, initial, session));
  useEffect(() => {
    try {
      reviewStorage(session).setItem(reviewKey(key), JSON.stringify(value));
    } catch {
      /* The demonstration works without storage. */
    }
  }, [key, value, session]);
  return [value, set] as const;
}
const Context = createContext<null | {
  v3: boolean;
  kit: Kit;
  setKit: (v: Kit) => void;
  profile: Profile;
  setProfile: (p: Profile) => void;
  saved: string[];
  toggleSave: (s: string) => void;
  reports: Report[];
  setReports: (r: Report[]) => void;
  stackIds: string[];
  toggleStack: (id: string) => void;
  stackNotes: Record<string, string>;
  setStackNotes: (notes: Record<string, string>) => void;
  draft: Report | null;
  setDraft: (r: Report | null) => void;
}>(null);
const useApp = () => useContext(Context)!;
function PLink({ to, ...props }: LinkProps) {
  const { kit, v3 } = useApp();
  if (v3) return <JourneyLink to={to} {...props} />;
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
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="p-intro">
      <div>
        {eyebrow && <Label>{eyebrow}</Label>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  const { v3 } = useApp();
  return (
    <nav className="p-crumbs" aria-label="Breadcrumb">
      {v3 && (
        <ReturnLink
          omit={
            items[0].to?.startsWith("/find-care") ? "/find-care" : undefined
          }
        />
      )}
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
export function V2App({ v3 = false }: { v3?: boolean }) {
  const prefix = v3 ? "/v3" : "/v2";
  const stored = (key: string) => (v3 ? "v3:" + key : key);
  const location = useLocation(),
    navigate = useNavigate();
  const currentPath = location.pathname.replace(/\/$/, "");
  const membershipPage = currentPath === prefix + "/membership";
  const explicit = new URLSearchParams(location.search).get("kit");
  const [remembered, setRemembered] = useState<Kit>(() => {
    try {
      if (v3) return "coast";
      const v = reviewStorage().getItem(reviewKey("panacea-appearance"));
      return isKit(v) ? v : "coast";
    } catch {
      return "coast";
    }
  });
  const kit = v3 ? "coast" : isKit(explicit) ? explicit : remembered;
  const [profile, setProfile] = useStored<Profile>(
    stored("panacea-sample-profile"),
    initialProfile,
    true,
  );
  const [stackIds, setStackIds] = useStored<string[]>(
    stored("panacea-wellness-stack"),
    initialStack,
    true,
  );
  const [stackNotes, setStackNotes] = useStored<Record<string, string>>(
    stored("panacea-stack-notes"),
    {},
    true,
  );
  function toggleStack(id: string) {
    setStackIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );
  }
  const [saved, setSaved] = useStored<string[]>(stored("panacea-saved"), []);
  const [reports, setReports] = useStored<Report[]>(
    stored("panacea-sample-reports"),
    [],
    true,
  );
  const [draft, setDraft] = useStored<Report | null>(
    stored("panacea-import-draft"),
    null,
    true,
  );
  const [styleOpen, setStyleOpen] = useState(false),
    [menu, setMenu] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      if (!v3) reviewStorage().setItem(reviewKey("panacea-appearance"), kit);
    } catch {}
  }, [kit, v3]);
  useEffect(() => {
    setMenu(false);
    if (v3) {
      const meta = v3Metadata(location.pathname);
      document.title = meta.title + " — Panacea";
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", meta.description);
      return;
    }
    window.scrollTo(0, 0);
    const title =
      location.pathname.split("/").filter(Boolean).at(-1) || "Welcome";
    document.title = `${v2GroupTitles[location.pathname.replace(/\/$/, "")] || (title === "v2" ? "More life. More you." : title.replaceAll("-", " "))} — Panacea`;
  }, [location.pathname, v3]);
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
    v3,
    stackIds,
    toggleStack,
    stackNotes,
    setStackNotes,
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
  const primaryNav = [
    [v2GroupTitles["/v2/stack"], "/stack"],
    [v2GroupTitles["/v2/my-health"], "/my-health"],
    [v2GroupTitles["/v2/resources"], "/resources"],
  ];
  const resourceNav = [
    [v2GroupTitles["/v2/learn"], "/learn"],
    [v2GroupTitles["/v2/find-care"], "/find-care"],
  ];
  const menuButton = useRef<HTMLButtonElement>(null);
  const navLinks = primaryNav.map(([label, to]) => (
    <div className="p-nav-item" key={to}>
      <PLink
        to={to}
        onClick={() => setMenu(false)}
        aria-current={
          location.pathname.replace(/\/$/, "") === "/v2" + to
            ? "page"
            : undefined
        }
      >
        {label}
      </PLink>
      {to === "/resources" && (
        <details
          key={location.key}
          className="p-resource-menu"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              e.currentTarget.open = false;
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && e.currentTarget.open) {
              e.stopPropagation();
              e.currentTarget.open = false;
              e.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label="Healthy Living Resources submenu">
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <ul>
            {resourceNav.map(([resourceLabel, resourcePath]) => (
              <li key={resourcePath}>
                <PLink to={resourcePath} onClick={() => setMenu(false)}>
                  {resourceLabel}
                </PLink>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  ));
  return (
    <Context.Provider value={value}>
      <div
        className={v3 ? "panacea-v2 panacea-v3" : "panacea-v2"}
        data-kit={kit}
      >
        <a className="p-skip" href="#p-main">
          Skip to content
        </a>
        {v3 ? (
          <>
            {/* Capture scroll before the header changes its footprint. */}
            <RoutePosition />
            <Header />
          </>
        ) : (
          <>
            {!membershipPage && (
              <div className="p-announcement">
                A little more understanding. A life full of possibility.
              </div>
            )}
            <header className="p-header">
              <div className="p-header-inner">
                <PLink to="/" className="p-wordmark" aria-label="Panacea home">
                  panacea
                </PLink>
                <nav className="p-desktop-nav" aria-label="Main navigation">
                  {navLinks}
                </nav>
                <div className="p-header-tools">
                  <button
                    className="p-style-button"
                    aria-haspopup="dialog"
                    aria-label="Style"
                    onClick={() => setStyleOpen(true)}
                  >
                    <span className="p-style-swatch" /> <span>Style</span>
                    <ChevronDown size={12} />
                  </button>
                  <VersionSwitch />
                  <button
                    className="p-icon-button p-menu"
                    ref={menuButton}
                    aria-expanded={menu}
                    aria-controls="p-mobile-nav"
                    aria-label="Navigation menu"
                    onClick={() => setMenu(!menu)}
                  >
                    {menu ? <X /> : <Menu />}
                  </button>
                  <PLink className="p-button p-membership" to="/membership">
                    <span className="p-membership-full">Become a Member</span>
                    <span className="p-membership-short">Join</span>
                  </PLink>
                </div>
              </div>
              {menu && (
                <nav
                  id="p-mobile-nav"
                  className="p-mobile-nav"
                  aria-label="Mobile navigation"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setMenu(false);
                      menuButton.current?.focus();
                    }
                  }}
                >
                  {navLinks}
                </nav>
              )}
            </header>
          </>
        )}
        <div className="sr-only" role="status">
          {notice}
        </div>
        <main id="p-main" tabIndex={v3 ? -1 : undefined}>
          <Routes>
            <Route path={prefix} element={v3 ? <MembershipHome /> : <Home />} />
            {v3 && <Route path="/v3/saved" element={<Saved items={saved} />} />}
            <Route
              path={prefix + "/membership"}
              element={<Membership kit={kit} v3={v3} />}
            />
            <Route path={prefix + "/stack"} element={<StackPage />} />
            <Route path={prefix + "/learn"} element={<Knowledge />} />
            <Route path={prefix + "/learn/glossary"} element={<Glossary />} />
            <Route path={prefix + "/learn/:slug"} element={<Guide />} />
            <Route
              path={prefix + "/my-health"}
              element={
                v3 ? (
                  <ResultsStart
                    name={profile.name || "Jo Ann"}
                    reports={reports}
                    reset={() => {
                      setReports([]);
                      setProfile(initialProfile);
                      setDraft(null);
                    }}
                  />
                ) : (
                  <Health />
                )
              }
            />
            <Route
              path={prefix + "/my-health/profile"}
              element={<ProfilePage />}
            />
            <Route
              path={prefix + "/my-health/import"}
              element={<ImportPage />}
            />
            <Route path={prefix + "/my-health/:type"} element={<Results />} />
            <Route path={prefix + "/find-care"} element={<Care />} />
            <Route path={prefix + "/find-care/:id"} element={<CareDetail />} />
            <Route path={prefix + "/resources"} element={<Resources />} />
            <Route
              path={prefix + "/resources/testing"}
              element={<TestingIndex />}
            />
            <Route
              path={prefix + "/resources/movement"}
              element={<MovementIndex />}
            />
            <Route
              path={prefix + "/resources/movement/:id"}
              element={<MovementDetail />}
            />
            <Route
              path={prefix + "/resources/supplements"}
              element={<SupplementIndex />}
            />
            <Route
              path={prefix + "/resources/supplements/:id"}
              element={<SupplementDetail />}
            />
            <Route path={prefix + "/resources/food"} element={<FoodIndex />} />
            <Route
              path={prefix + "/resources/food/:id"}
              element={<FoodDetail />}
            />
            {!v3 && <Route path="/v2/compare" element={<Compare />} />}
            <Route path="*" element={<Missing />} />
          </Routes>
        </main>
        {currentPath === prefix && <Partners />}
        {v3 ? (
          <Footer />
        ) : membershipPage ? (
          <footer className="mem-footer">
            <div className="p-container">
              <span>© 2026 Panacea · For the life you want to live.</span>
              <nav aria-label="Footer navigation">
                <PLink to="/resources/testing">Testing locations</PLink>
                <PLink to="/learn">Health library</PLink>
                <PLink to="/my-health">Your biomarkers</PLink>
              </nav>
            </div>
          </footer>
        ) : (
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
              <PLink to="/membership">Membership</PLink>
              {[...primaryNav, ...resourceNav].map(([label, to]) => (
                <PLink key={to} to={to}>
                  {label}
                </PLink>
              ))}
            </div>
            <div>
              <Label>A thoughtful beginning</Label>
              <p>
                Education, health context, and everyday resources. Together in
                one place.
              </p>
              <PLink to="/compare">Explore the five styles</PLink>
            </div>
            <div className="p-footer-base">
              <span>© 2026 Panacea · V2 prototype</span>
              <span>Panacea product preview · For a life well lived.</span>
            </div>
          </footer>
        )}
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
          Explore healthy living resources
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
    { saved, v3 } = useApp();
  const q = p.get("q") || "",
    topic = p.get("topic") || "All topics",
    format = p.get("format") || "All formats";
  const normalized = q
    .toLowerCase()
    .replaceAll("dexa", "dxa")
    .replaceAll("ldl cholesterol", "ldl")
    .replaceAll("vo2", "vo₂");
  const measureQuery = v3
    ? normalized.replace(/vo₂\s*max/g, "vo₂").trim()
    : normalized;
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
      (!p.get("saved") || (v3 && saved.includes(a.slug))) &&
      `${a.title} ${a.topic} ${a.ids.join(" ")}`
        .toLowerCase()
        .includes(measureQuery),
  );
  function filter(k: string, v: string) {
    const next = new URLSearchParams(p);
    v ? next.set(k, v) : next.delete(k);
    setP(next, { replace: true, preventScrollReset: true });
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Health Library" }]} />
      <Intro
        eyebrow="Health Library"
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
      <div className="p-topic-chips" role="group" aria-label="Filter by topic">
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
          {matching.length + mg.length}{" "}
          {v3
            ? matching.length + mg.length === 1
              ? "guide"
              : "guides"
            : "guides · Browse by subject, at your own pace."}
        </p>
        <button
          className="p-text-link"
          onClick={() => setP(v3 ? {} : { kit: useKitValue(p) })}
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
function SaveGuide({ slug }: { slug: string }) {
  const { saved, toggleSave } = useApp();
  const active = saved.includes(slug);
  return (
    <button
      className="v3-save"
      aria-pressed={active}
      onClick={() => toggleSave(slug)}
    >
      <Bookmark
        size={17}
        fill={active ? "currentColor" : "none"}
        aria-hidden="true"
      />
      {active ? "Saved" : "Save guide"}
    </button>
  );
}

function Guide() {
  const { slug } = useParams();
  const { v3 } = useApp();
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
        items={[
          { label: "Health Library", to: "/learn" },
          { label: topicFor(a.slug) },
        ]}
      />
      <div className="p-guide-title">
        {v3 && <SaveGuide slug={a.slug} />}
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
          {["numeri-narrant", "inter-omnia"].includes(a.slug) && (
            <AssessmentLink
              kind={a.slug === "numeri-narrant" ? "dexa" : "blood-tests"}
            />
          )}
          {v3 ? (
            <ArticleNext slug={a.slug} />
          ) : (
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
          )}
        </article>
      </div>
    </div>
  );
}
function ArticleNext({ slug }: { slug: string }) {
  const origin = useReportOrigin();
  const next: Record<string, [string, string]> = {
    "parva-initia": ["Read the VO₂ guide", "/learn/vo2-peak"],
    "numeri-narrant": ["View sample DEXA results", "/my-health/dexa"],
    "inter-omnia": ["View sample blood results", "/my-health/blood-tests"],
    "ars-vivendi": ["Explore a sample report", "/my-health"],
    "quotidie-bene": ["Explore local food options", "/resources/food"],
    "novum-iter": [
      "Find a primary care practice",
      "/find-care?type=Primary+care",
    ],
    "vita-per-annos": ["Explore Your Pillars of Health", "/stack"],
    "quietis-spatium": ["Read about evening routines", "/learn/tempus-leniter"],
    "tempus-leniter": [
      "Prepare for a conversation about sleep",
      "/learn/novum-iter",
    ],
  };
  const [label, to] = next[slug] || [
    "Explore local movement options",
    "/resources/movement",
  ];
  return (
    <div className="p-next">
      <Label>Next step</Label>
      {origin ? <ReturnLink /> : <ButtonLink to={to}>{label}</ButtonLink>}
    </div>
  );
}

function MeasurementGuide({
  guide: g,
}: {
  guide: (typeof measurementGuides)[number];
}) {
  const { v3 } = useApp();
  const origin = useReportOrigin();
  const list = measures.filter((m) => g.ids.includes(m.id));
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[{ label: "Health Library", to: "/learn" }, { label: g.topic }]}
      />
      <div className="p-guide-title">
        {v3 && <SaveGuide slug={g.slug} />}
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
                automatically your treatment goal. The sample result pages
                include clearly labeled, invented peer comparisons to
                demonstrate the experience. These are separate from sourced
                clinical guidance.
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
          <AssessmentLink kind={list[0].kind} />
          {v3 && origin ? (
            <div className="p-next">
              <Label>Discuss the result</Label>
              <h3>Bring your questions to a clinician.</h3>
              <ButtonLink
                to={"/find-care?type=Primary+care&assessment=" + list[0].kind}
              >
                Find primary care
              </ButtonLink>
            </div>
          ) : (
            <div className="p-next">
              <Label>See it in context</Label>
              <h3>See the full report.</h3>
              <ButtonLink
                to={"/my-health/" + list[0].kind + "?metric=" + list[0].id}
              >
                View sample{" "}
                {list[0].kind === "vo2-max"
                  ? "fitness results"
                  : "blood biomarkers"}
              </ButtonLink>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
function Glossary() {
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Health Library", to: "/learn" },
          { label: "Glossary" },
        ]}
      />
      <Intro
        eyebrow="Plain-language glossary"
        title="A little clarity, close at hand."
        description="Useful definitions for the measurements you will meet in your biomarker results."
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
      <span>Your health, with a little more context.</span>
      <PLink to="/my-health/profile">Edit profile</PLink>
    </div>
  );
}
function Health() {
  const { profile, reports, setReports, setProfile, setDraft } = useApp();
  const age = ageAt(profile.birthdate, "2026-12-11");
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Your Biomarkers" }]} />
      <SampleNote />
      <Intro
        eyebrow="Your measurements, in context"
        title="Your Biomarkers"
        description={`${age === null ? "Age unknown" : age + " years"} · ${profile.location || "Location not provided"}. Your measurements, with room for the details that matter.`}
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
              <h2>{biomarkerLabels[c.kind]}</h2>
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
              <span className="p-text-link">View results</span>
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
          Your profile and report imports remain in this browser tab’s session
          storage. They are not uploaded to a health record system. Appearance
          and saved-item preferences are stored separately. Use synthetic
          reports only.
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
  const { v3 } = useApp();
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
            : v3
              ? "Sample measurements over time"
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
    { profile: currentProfile, reports, v3 } = useApp();
  const { state } = useLocation();
  const [p, setP] = useSearchParams();
  const [explain, setExplain] = useState(false);
  if (!["blood-tests", "dexa", "vo2-max"].includes(type || ""))
    return <Missing />;
  const kind = type as Kind;
  // A sample import can share a date with the built-in example. Keep the
  // two histories distinct so a file can never replace a membership example.
  const showImport = v3 && p.get("imported") === "1";
  const origin = v3 && !showImport ? p.get("from") : null;
  const excerpt =
    origin === "prevention" ? storyExcerpt(p.get("story"), kind) : undefined;
  const homeExample = origin === "prevention" || origin === "home";
  const profile = homeExample ? initialProfile : currentProfile;
  const dateList = Array.from(
    new Set([
      ...(showImport ? [] : dates),
      ...reports
        .filter((r) => r.type === kind && (!v3 || showImport))
        .map((r) => r.date),
    ]),
  ).sort();
  if (
    !dateList.length ||
    (showImport && p.has("date") && !dateList.includes(p.get("date")!))
  )
    return (
      <div className="p-container p-page p-empty">
        <h1>This imported sample is unavailable.</h1>
        <p>Imported files stay in the tab where you opened them.</p>
        <ButtonLink to="/my-health/import">Import a sample report</ButtonLink>
        <ButtonLink to="/my-health" secondary>
          Explore sample results
        </ButtonLink>
      </div>
    );
  const date = dateList.includes(p.get("date") || "")
    ? p.get("date")!
    : dateList.at(-1)!;
  const imported =
    v3 && !showImport
      ? undefined
      : reports.filter((r) => r.type === kind && r.date === date).at(-1);
  const all = excerpt
    ? [excerpt.marker]
    : measures.filter(
        (m) =>
          m.kind === kind &&
          (!imported ||
            imported.rows.some((r) => !r.excluded && r.id === m.id)),
      );
  const m = all.find((m) => m.id === p.get("metric")) || all[0];
  const di = dates.indexOf(date);
  const val = imported
    ? Number(imported.rows.find((r) => r.id === m.id && !r.excluded)!.value)
    : m.values[di];
  const source = excerpt
    ? "Fictional report excerpt"
    : imported?.source || "Panacea assessment report";
  const method = imported?.method || m.method;
  const precision = imported
    ? Math.min(8, (String(val).split(".")[1] || "").length)
    : (m.precision ?? 0);
  const points = imported
    ? [{ date, value: val }]
    : dates.map((date, i) => ({ date, value: m.values[i] }));
  const age =
    v3 && imported
      ? null
      : ageAt(excerpt?.birthdate ?? profile.birthdate, date);
  const clinical = glucoseContext(m.id, val);
  const peer = excerpt
    ? null
    : illustrativePeer(m.id, age, profile.sex, !!imported);
  const delta = peer ? val - peer.median : 0;
  const sinceFirst = val - points[0].value;
  const guide =
    kind === "dexa"
      ? "numeri-narrant"
      : measurementGuides.find((g) => g.ids.includes(m.id))?.slug;
  const previous = !imported && di > 0 ? points[di - 1] : null;
  const sampleLdl = v3 && !showImport && m.id === "ldl";
  const sampleName = excerpt?.name || profile.name || "Jo Ann";
  const trendId = sampleLdl || excerpt ? m.id + "-trend" : undefined;
  function update(key: string, value: string) {
    const next = new URLSearchParams(p);
    next.set(key, value);
    setP(next, { preventScrollReset: true, state: v3 ? state : undefined });
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: v3 ? "Results" : "Your Biomarkers", to: "/my-health" },
          { label: v3 ? reportNames[kind] : biomarkerLabels[kind] },
        ]}
      />
      {!v3 && <SampleNote />}
      <Intro
        eyebrow={
          v3
            ? imported
              ? "Imported sample · " + source
              : "Fictional sample · " + sampleName
            : kind === "blood-tests"
              ? "Your sample blood-test report"
              : kind === "dexa"
                ? "Your sample imaging report"
                : "Your sample exercise-test report"
        }
        title={v3 ? reportNames[kind] + " results" : biomarkerLabels[kind]}
        description={
          v3
            ? ""
            : kind === "blood-tests"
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
      {v3 && all.length > 1 && (
        <label className="p-field v3-mobile-measure">
          Measurement
          <select
            value={m.id}
            onChange={(e) => update("metric", e.target.value)}
          >
            {all.map((row) => (
              <option value={row.id} key={row.id}>
                {row.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="p-report-layout">
        <aside className="p-measure-list">
          <Label>Measurements</Label>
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
          <section
            className="p-surface p-measure-panel"
            id={trendId}
            tabIndex={trendId ? -1 : undefined}
          >
            {origin === "prevention" && (
              <Link
                className="v3-return"
                to="/v3/#prevention"
                state={{ visitDate: date, storyId: excerpt?.id }}
              >
                ← Back to {sampleName}’s year
              </Link>
            )}
            {origin === "home" && (
              <Link className="v3-return" to="/v3/#what-we-test">
                ← Back to what we test
              </Link>
            )}
            <div className="p-section-row">
              <Label>
                {homeExample ? "Fictional sample · " + sampleName : m.group}
              </Label>
              <span className="p-tag">
                {imported
                  ? "Imported demo data"
                  : v3
                    ? displayDate(date)
                    : "Recorded result"}
              </span>
            </div>
            <h2>{m.name}</h2>
            <div className="p-result-number">
              {val.toFixed(precision)}
              <small>{m.unit}</small>
            </div>
            {v3 && previous && (
              <p className="v3-prior">
                Previously{" "}
                <strong>
                  {previous.value.toFixed(precision)} {m.unit}
                </strong>{" "}
                on {displayDate(previous.date)}
              </p>
            )}
            <p>
              {m.definition}
              {sampleLdl &&
                " A change in LDL alone does not establish a diagnosis."}
            </p>
            {v3 && guide && (
              <PLink
                id="sample-guide"
                className="v3-read p-text-link"
                to={"/learn/" + guide}
              >
                {kind === "dexa"
                  ? "Read the DEXA guide"
                  : kind === "vo2-max"
                    ? "Read the VO₂ guide"
                    : m.group === "Lipids"
                      ? "Read the LDL guide"
                      : "Read the blood sugar guide"}
              </PLink>
            )}
            {!v3 && <AssessmentLink kind={kind} compact />}
            <button
              className="p-text-link p-explain"
              onClick={() => setExplain(true)}
            >
              What does this mean?
            </button>
            {v3 && !showImport && (
              <PreviewSharing
                kind={kind}
                date={date}
                storyId={excerpt?.id}
                className="p-text-link v3-share-result"
              />
            )}
            {v3 && <Trend measure={{ ...m, precision }} points={points} />}
            <div className="p-result-provenance">
              <span>
                {displayDate(date)} · Age at measurement:{" "}
                {age === null ? "unknown" : age}
              </span>
              <span>Source: {source}</span>
              <span>Method: {method}</span>
            </div>
            {!v3 && <Trend measure={{ ...m, precision }} points={points} />}
            {v3 && <AssessmentLink kind={kind} compact />}
            {imported && (
              <p className="p-small">
                The imported result is shown separately. Method comparability to
                the sample history has not been verified, so no connecting trend
                line is drawn.
              </p>
            )}
          </section>
          <section className="p-context-grid">
            {excerpt && (
              <article className="p-surface">
                <Label>
                  {sampleName}’s visit · {displayDate(date)}
                </Label>
                <h3>{excerpt.visits[di].title}</h3>
                <p>{excerpt.visits[di].note}</p>
              </article>
            )}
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
            {!excerpt && (
              <article className="p-surface">
                <Label>Illustrative peer comparison</Label>
                <h3>
                  {peer
                    ? v3
                      ? "How the sample compares"
                      : "Your number, in company."
                    : "Choose a compatible comparison."}
                </h3>
                {peer ? (
                  <>
                    <p>
                      Invented comparison group: women ages 50–54. Age at this
                      measurement: {age}.
                    </p>
                    <div className="p-peer-stats">
                      <div>
                        <span>{v3 ? "Sample result" : "Your result"}</span>
                        <strong>
                          {val.toFixed(precision)} <small>{m.unit}</small>
                        </strong>
                      </div>
                      <div>
                        <span>Made-up peer median</span>
                        <strong>
                          {peer.median.toFixed(m.precision ?? 0)}{" "}
                          <small>{m.unit}</small>
                        </strong>
                      </div>
                    </div>
                    <p className="p-peer-position">
                      {Math.abs(delta) < 0.00001
                        ? "At the invented peer median."
                        : `${Math.abs(delta).toFixed(m.precision ?? 0)} ${m.unit} ${delta > 0 ? "above" : "below"} the invented peer median.`}
                    </p>
                    <p>
                      Invented middle 50% of peers: {peer.band[0]}–
                      {peer.band[1]} {m.unit}.{" "}
                      {v3
                        ? "The sample sits " +
                          (val < peer.band[0]
                            ? "below"
                            : val > peer.band[1]
                              ? "above"
                              : "within") +
                          " this illustrative band."
                        : val < peer.band[0]
                          ? "Your result sits below this illustrative band."
                          : val > peer.band[1]
                            ? "Your result sits above this illustrative band."
                            : "Your result sits within this illustrative band."}{" "}
                      Higher or lower does not automatically mean healthier.
                    </p>
                  </>
                ) : (
                  <p>
                    {imported
                      ? "Invented peer figures are not applied to imported reports."
                      : "This design example covers women ages 50–54 only. An applicable comparison would need a sourced dataset for this profile."}
                  </p>
                )}
                <p className="p-small p-illustrative-note">
                  {illustrativeNote}
                </p>
              </article>
            )}
          </section>
          <section className="p-personal-context">
            <Label>{v3 ? "Sample context" : "Your personal context"}</Label>
            <h3>
              {v3
                ? imported
                  ? "About this imported sample"
                  : "What this means for " + sampleName
                : "What this means for you, " + profile.name + "."}
            </h3>
            {peer && (
              <div className="p-personal-story">
                <p className="p-small">
                  <strong>
                    Illustrative explanation · sample reports and profile
                  </strong>
                </p>
                <p>
                  {v3 ? (
                    sampleName + "’s goal is to “" + profile.goals + ".” "
                  ) : (
                    <>
                      At {age}, with a goal to “{profile.goals},” your result is
                      one part of a bigger story.{" "}
                    </>
                  )}
                  {Math.abs(sinceFirst) < 0.00001
                    ? "This is the first measurement in the displayed sample history."
                    : `Compared with ${displayDate(points[0].date)}, ${v3 ? "the sample" : "your"} ${m.name} is ${Math.abs(sinceFirst).toFixed(m.precision ?? 0)} ${m.unit} ${sinceFirst > 0 ? "higher" : "lower"}.`}
                </p>
                {v3 ? (
                  <div>
                    <strong>Example feedback for {sampleName}</strong>
                    <p>“{peer.meaning}”</p>
                  </div>
                ) : (
                  <p>{peer.meaning}</p>
                )}
                <div className="p-personal-facts">
                  <div>
                    <strong>{v3 ? "Movement" : "Your movement"}</strong>
                    <p>{profile.activity}</p>
                  </div>
                  <div>
                    <strong>{v3 ? "Recovery" : "Your recovery"}</strong>
                    <p>{profile.sleep}</p>
                  </div>
                </div>
                <p className="p-small">
                  Self-described ancestry: {profile.ancestry || "not entered"}.
                  The invented comparison is matched on age and sex only.
                  Ancestry does not adjust {v3 ? "the sample" : "your result"}{" "}
                  or set a health target here.
                </p>
              </div>
            )}
            <p>{m.limits}</p>
            {(!v3 || !imported) &&
              kind === "dexa" &&
              ["tscore", "zscore", "bmd"].includes(m.id) && (
                <p>
                  Reported menopause context: {profile.menopause.toLowerCase()}.{" "}
                  {profile.menopause === "Postmenopausal"
                    ? "ISCD generally prefers T-scores in postmenopausal women. This demo still leaves diagnosis to a clinician."
                    : "A diagnostic T-score classification is not applied. Z-scores are generally preferred before menopause; applicability requires the clinical context."}
                </p>
              )}
            {!excerpt && (!v3 || !imported) && (
              <>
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
                  inform these explanations; they do not alter the recorded
                  value or create an adjusted threshold.
                </p>
              </>
            )}
            <div className="p-question">
              <strong>A question to bring</strong>
              <p>
                “
                {peer?.question ||
                  "What other information would help us interpret this result, and is there a reason to repeat or follow up on it?"}
                ”
              </p>
            </div>
            <div className="p-actions">
              {!excerpt && (
                <PLink
                  className="p-text-link"
                  to={
                    v3
                      ? "/my-health/profile"
                      : kind === "vo2-max"
                        ? "/learn/vo2-peak"
                        : kind === "dexa"
                          ? "/learn/numeri-narrant"
                          : m.group === "Glucose regulation"
                            ? "/learn/a1c-and-glucose"
                            : "/learn/ldl-cholesterol"
                  }
                >
                  {v3 ? "View sample profile" : "Read the related explainer"}
                </PLink>
              )}
              <PLink
                className="p-text-link"
                to={
                  "/find-care?type=" +
                  encodeURIComponent(
                    kind === "vo2-max" ? "Physical therapy" : "Primary care",
                  ) +
                  (v3 ? "&assessment=" + kind : "")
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
          <h3>{v3 ? "About the reference" : "About your reference"}</h3>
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
  const { profile, setProfile, v3 } = useApp();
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
          { label: v3 ? "Results" : "Your Biomarkers", to: "/my-health" },
          { label: v3 ? "Sample profile" : "Your profile" },
        ]}
      />
      <Intro
        eyebrow={v3 ? "Fictional profile" : "Your profile"}
        title={v3 ? "Sample profile" : "A little about Jo Ann."}
        description={
          v3
            ? "Use fictional details only. Edits stay in this browser tab."
            : "The routines, goals and everyday details that make health personal. Your edits stay in this browser tab."
        }
      />
      <section className="p-surface p-member-story">
        <div>
          <Label>The life around the numbers</Label>
          <h2>A few things worth protecting.</h2>
          <p>
            {profile.name} wants health to support a full life: unhurried walks
            by the lake, dinners with friends, and enough strength and
            confidence for the next trail. The goal is to understand the
            measurements without letting them become the whole story.
          </p>
        </div>
        <div className="p-member-routine">
          <div>
            <strong>What matters most</strong>
            <p>{profile.goals}</p>
          </div>
          <div>
            <strong>Movement in an ordinary week</strong>
            <p>
              {profile.activity ||
                "Lakeside walks, a little strength training, and a weekend trail when there is time."}
            </p>
          </div>
          <div>
            <strong>Making room for rest</strong>
            <p>
              {profile.sleep ||
                "A consistent bedtime, a quieter evening, and enough energy for tomorrow."}
            </p>
          </div>
        </div>
      </section>
      <form
        className="p-profile"
        onSubmit={(e) => {
          e.preventDefault();
          setStatus("Profile saved in this browser tab.");
        }}
      >
        <section className="p-surface">
          <h2>The basics</h2>
          <div className="p-form-grid">
            {field("name", "Name")}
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
              "Optional profile context. The illustrative peer comparison uses age and sex, without an ancestry adjustment.",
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
          <summary>
            {v3
              ? "Sample routines and preferences"
              : "Your everyday life & discovery preferences"}
          </summary>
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
            Save profile
          </button>
          <ButtonLink secondary to="/my-health">
            {v3 ? "Return to results" : "Return to Your Biomarkers"}
          </ButtonLink>
          <span role="status">{status}</span>
        </div>
      </form>
    </div>
  );
}
function ImportPage() {
  const { draft, setDraft, reports, setReports, kit, v3 } = useApp();
  const [error, setError] = useState(""),
    [filename, setFilename] = useState(""),
    [kind, setKind] = useState<Kind>("blood-tests");
  const navigate = useNavigate();
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const showReview = v3 && !!draft;
  useEffect(() => {
    if (showReview && reviewHeading.current) {
      reviewHeading.current.focus({ preventScroll: true });
      reviewHeading.current.scrollIntoView({ block: "start" });
    }
  }, [showReview]);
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
        v3
          ? importedReportPath(verified)
          : `/v2/my-health/${verified.type}?date=${verified.date}&kit=${kit}`,
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: v3 ? "Results" : "Your Biomarkers", to: "/my-health" },
          { label: "Import report" },
        ]}
      />
      <Intro
        eyebrow={v3 ? "Sample data only" : "Bring the details together"}
        title={v3 ? "Import a sample report" : "A report, reviewed by you."}
        description={
          v3
            ? "Use a supplied example or choose a sample JSON file. Review each measurement before adding it to this tab."
            : "Choose a structured report, review its measurements, then add it to your dashboard."
        }
      />
      <div className="p-import-layout">
        <div>
          <section className="p-surface p-upload">
            <Upload size={30} strokeWidth={1.3} />
            <h2>Choose a report</h2>
            <p>
              JSON reports, up to 1 MB. Blood work, body composition, and
              fitness results are supported.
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
                {Object.entries(v3 ? reportNames : biomarkerLabels).map(
                  ([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ),
                )}
              </select>
            </label>
            <div className="p-actions">
              <button
                className="p-button p-secondary"
                onClick={() => {
                  setError("");
                  setFilename("Supplied example report");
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
                    source: "Manually entered report",
                    method: "Unknown — manually entered result",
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
              <h2 ref={reviewHeading} tabIndex={v3 ? -1 : undefined}>
                {v3 ? reportNames[draft.type] : biomarkerLabels[draft.type]}
              </h2>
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
                {v3 ? reportNames[r.type] : biomarkerLabels[r.type]} ·{" "}
                {displayDate(r.date)} · {r.source}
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
function DirectoryHeader({ testing = false }: { testing?: boolean }) {
  const { search } = useLocation();
  const clinicians = (
    <>
      <UserRound size={18} aria-hidden="true" /> Clinicians
    </>
  );
  const locations = (
    <>
      <MapPin size={18} aria-hidden="true" /> Testing locations
    </>
  );
  return (
    <>
      <Breadcrumb
        items={[{ label: testing ? "Testing locations" : "Find care" }]}
      />
      <div className="v3-directory-intro">
        <Label>Sample directory · Burlington &amp; South Burlington, VT</Label>
        <h1>{testing ? "Testing locations" : "Find care"}</h1>
        <p>
          {testing
            ? "Compare test methods, visit length and sample fees."
            : "Compare fictional practices and clinicians. Primary care listings let you preview sharing a sample report. Practice fees and visits are separate."}
        </p>
      </div>
      <nav className="v3-directory-nav" aria-label="Directory">
        {testing ? (
          <PLink to={"/find-care" + search}>{clinicians}</PLink>
        ) : (
          <span aria-current="page">{clinicians}</span>
        )}
        {testing ? (
          <span aria-current="page">{locations}</span>
        ) : (
          <PLink to={"/resources/testing" + search}>{locations}</PLink>
        )}
      </nav>
    </>
  );
}
function DirectoryFilters({
  label,
  options,
  selected,
  choose,
}: {
  label: string;
  options: Record<string, string>;
  selected: string;
  choose: (value: string) => void;
}) {
  return (
    <div
      className="p-topic-chips v3-directory-options"
      role="group"
      aria-label={label}
    >
      {Object.entries(options).map(([value, name]) => (
        <button
          key={value}
          aria-pressed={selected === value}
          onClick={() => {
            if (selected !== value) choose(value);
          }}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
function Care() {
  const { saved, profile, v3 } = useApp();
  const { state } = useLocation();
  const [p, setP] = useSearchParams();
  const type = p.get("type") || "All types",
    place = p.get("place") || "All locations",
    format = p.get("format") || "Any visit format",
    patients = p.get("patients") || "Any new-patient status",
    insurance = p.get("insurance") || "Any insurance status";
  function filter(k: string, v: string) {
    const n = new URLSearchParams(p);
    n.set(k, v);
    setP(n, {
      replace: true,
      preventScrollReset: true,
      state: v3 ? state : undefined,
    });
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
  const filters = (
    <aside className="p-filter-panel">
      {!v3 && (
        <div className="p-section-row">
          <h2>Find your fit</h2>
          <SlidersHorizontal size={20} />
        </div>
      )}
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
      ]
        .filter((f) => !v3 || f.key !== "type")
        .map((f) => (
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
        My saved shortlist ({saved.filter((v) => v.startsWith("care:")).length})
      </label>
      <button
        className="p-text-link"
        onClick={() => {
          if (!v3) return setP({ kit: useKitValue(p) });
          const next = new URLSearchParams(p);
          for (const key of [
            "type",
            "place",
            "format",
            "patients",
            "insurance",
            "saved",
          ])
            next.delete(key);
          setP(next, { state });
        }}
      >
        Clear filters
      </button>
    </aside>
  );
  const activeFilters = [
    place !== "All locations",
    format !== "Any visit format",
    patients !== "Any new-patient status",
    insurance !== "Any insurance status",
    !!p.get("saved"),
  ].filter(Boolean).length;
  return (
    <div
      className={v3 ? "p-container p-page v3-directory" : "p-container p-page"}
    >
      {v3 ? (
        <>
          <DirectoryHeader />
          <DirectoryFilters
            label="Type of care"
            selected={type}
            options={{
              "All types": "All care",
              "Primary care": "Primary care",
              "Physical therapy": "Physical therapy",
            }}
            choose={(value) => filter("type", value)}
          />
        </>
      ) : (
        <>
          <Breadcrumb items={[{ label: "Care Directory" }]} />
          <Intro
            eyebrow="Care Directory · Vermont"
            title="Good care starts with a good fit."
            description="Compare the practical details. Keep a shortlist. Know what to ask before taking the next step."
          />
          <div className="p-directory-callout">
            <MapPin size={22} />
            <p>
              Care around Burlington and South Burlington, Vermont. Your profile
              location: {profile.location || "not provided"}. Compare
              specialties, approach and the practical details that make a good
              fit.
            </p>
          </div>
          <PLink
            className="p-text-link p-testing-directory-link"
            to="/resources/testing"
          >
            Looking for a test? Explore local VO₂, DXA, and blood-work services
          </PLink>
        </>
      )}
      <div className="p-directory-layout">
        {v3 ? (
          <details className="v3-directory-more">
            <summary>
              <SlidersHorizontal size={17} aria-hidden="true" />
              More filters{activeFilters > 0 && " (" + activeFilters + ")"}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {filters}
          </details>
        ) : (
          filters
        )}
        <div>
          <div className="p-results-count">
            <p role={v3 ? "status" : undefined}>
              {records.length}{" "}
              {v3 && records.length === 1 ? "care option" : "care options"}
            </p>
          </div>
          <div className="p-directory-cards">
            {records.map((r) => (
              <ProviderCard key={r.id} record={r} />
            ))}
          </div>
          {!records.length && (
            <div className="p-empty">
              <h2>No matches just yet.</h2>
              <p>
                Try another location or type of care, or remove a filter to see
                more options.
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
  const { saved, toggleSave, v3 } = useApp();
  const { search } = useLocation();
  const details = "/find-care/" + r.id + (v3 ? search : "");
  return (
    <article className="p-surface p-provider-card">
      <div className="p-provider-top">
        <div className="p-avatar" aria-hidden="true">
          {r.initials}
        </div>
        <div>
          <Label>{r.type}</Label>
          <h2>
            <PLink to={details}>{r.name}</PLink>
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
      <PLink className="p-text-link" to={details}>
        View {r.role.includes("practice") ? "practice" : "professional"} details
      </PLink>
    </article>
  );
}
function CareDetail() {
  const { id } = useParams(),
    r = providerRecords.find((r) => r.id === id),
    { profile, saved, toggleSave, v3 } = useApp();
  const { search } = useLocation();
  if (!r) return <Missing />;
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          {
            label: v3 ? "Find care" : "Care Directory",
            to: "/find-care" + (v3 ? search : ""),
          },
          { label: r.name },
        ]}
      />
      <Intro
        eyebrow={v3 ? "Fictional listing · " + r.role : r.role}
        title={r.name}
        description={r.description}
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
      <div
        className={
          v3 ? "p-stack-profile-action p-actions" : "p-stack-profile-action"
        }
      >
        {v3 && r.type === "Primary care" && (
          <PreviewSharing recipientId={r.id} className="p-button" />
        )}
        <StackButton id={"care:" + r.id} />
        {v3 && (
          <PLink className="p-text-link" to={"/resources/testing" + search}>
            Testing locations
          </PLink>
        )}
      </div>
      <div className="p-profile-facts">
        <span>
          <MapPin size={17} />
          {r.neighborhood}
        </span>
        <span>{r.format}</span>
        <span>{r.languages}</span>
      </div>
      <div className="p-detail-grid p-care-profile">
        <article className="p-prose">
          <section className="p-surface">
            <Label>The story behind the care</Label>
            <h2>
              {r.role.includes("practice")
                ? "A practice with a purpose."
                : "A little about " + r.name.split(",")[0] + "."}
            </h2>
            <p>{r.story}</p>
            <div className="p-founder-line">
              <span className="p-avatar" aria-hidden="true">
                {r.initials}
              </span>
              <div>
                <strong>{r.founder}</strong>
                <span>{r.since}</span>
              </div>
            </div>
          </section>
          <section className="p-surface">
            <Label>How care feels here</Label>
            <h2>A thoughtful, practical approach.</h2>
            <p>{r.approach}</p>
            <h3>Areas of focus</h3>
            <ul>
              {r.specialties.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <section className="p-surface">
            <Label>Your first visit</Label>
            <h2>Room to get to know you.</h2>
            <p>{r.visit}</p>
            <h3>The people around your care</h3>
            <ul>
              {r.team.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <PLink className="p-text-link" to="/learn/novum-iter">
              Prepare for a useful health conversation
            </PLink>
          </section>
          <section className="p-surface p-faq">
            <h2>A few things you might wonder.</h2>
            {r.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>
        </article>
        <aside>
          <div className="p-surface p-prose">
            <Label>The practical details</Label>
            <h2>{r.practice}</h2>
            <dl className="p-practical-list">
              <div>
                <dt>Location</dt>
                <dd>{r.neighborhood}</dd>
              </div>
              <div>
                <dt>Office hours</dt>
                <dd>{r.hours}</dd>
              </div>
              <div>
                <dt>Visit format</dt>
                <dd>{r.format}</dd>
              </div>
              <div>
                <dt>Languages</dt>
                <dd>{r.languages}</dd>
              </div>
              <div>
                <dt>New patients</dt>
                <dd>{r.patients}</dd>
              </div>
            </dl>
            <p className="p-small">
              Contact the practice to confirm current appointment availability.
            </p>
          </div>
          <div className="p-surface p-prose">
            <Label>Plan details matter</Label>
            <h2>Insurance: {r.network.toLowerCase()}</h2>
            <p>
              {!v3 &&
                (profile.insurance
                  ? `Your entered plan: ${profile.insurance}. `
                  : "Add your exact plan and network to your profile to keep them close at hand. ")}
              An insurer name alone does not establish participation in a
              particular network.
            </p>
            <p>
              Check the plan directory, then confirm the clinician, service
              location and exact plan with the practice before care.
            </p>
            <a
              className="p-text-link"
              href="https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/find-action-plan/changing-health-insurance"
              target="_blank"
              rel="noreferrer"
            >
              CMS · Health insurance help
            </a>
          </div>
          <div className="p-next">
            <Label>Keep your questions together</Label>
            <h3>A good fit is in the details.</h3>
            <ul>
              <li>Confirm your plan, referral requirements and visit fees.</li>
              <li>Ask how follow-up questions and test results are handled.</li>
              <li>Bring your medicine list and any outside reports.</li>
              <li>Ask what a membership includes if the practice uses one.</li>
            </ul>
            {v3 && !saved.some((id) => id.startsWith("care:")) ? (
              <PLink className="p-text-link" to={"/find-care" + search}>
                Compare other care options
              </PLink>
            ) : (
              <PLink className="p-text-link" to="/find-care?saved=1">
                Review your saved shortlist
              </PLink>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
function AssessmentLink({
  kind,
  compact = false,
}: {
  kind: Kind;
  compact?: boolean;
}) {
  const { v3 } = useApp();
  const offer = testingTypes[kind];
  return (
    <aside
      className={"p-assessment-link" + (compact ? " p-assessment-compact" : "")}
      aria-label="Update this measurement"
    >
      <Activity size={22} aria-hidden="true" />
      <div>
        <strong>{offer.prompt}</strong>
        <p>{offer.description}</p>
        <PLink
          className="p-text-link"
          to={"/resources/testing?assessment=" + kind}
        >
          Find local{" "}
          {kind === "blood-tests"
            ? "blood work"
            : v3 && kind === "dexa"
              ? "DEXA scans"
              : offer.name}{" "}
          <span aria-hidden="true">→</span>
        </PLink>
      </div>
    </aside>
  );
}
function TestingIndex() {
  const [p, setP] = useSearchParams();
  const { profile, v3 } = useApp();
  const { state } = useLocation();
  const selection = p.get("assessment") || "all";
  const selected = Object.hasOwn(testingTypes, selection)
    ? (selection as Kind)
    : "all";
  const visible = testingResources.filter(
    (r) => selected === "all" || r.type === selected,
  );
  function selectTest(value: string) {
    const next = new URLSearchParams(p);
    next.set("assessment", value);
    setP(next, { preventScrollReset: true, state: v3 ? state : undefined });
  }
  return (
    <div
      className={v3 ? "p-container p-page v3-directory" : "p-container p-page"}
    >
      {v3 ? (
        <>
          <DirectoryHeader testing />
          <DirectoryFilters
            label="Assessment type"
            selected={selected}
            options={{
              all: "All tests",
              "blood-tests": "Blood work",
              "vo2-max": "VO₂ max",
              dexa: "DEXA",
            }}
            choose={selectTest}
          />
        </>
      ) : (
        <>
          <Breadcrumb
            items={[
              { label: "Healthy Living Resources", to: "/resources" },
              { label: "Local Health Testing" },
            ]}
          />
          <Intro
            eyebrow="A fresh measurement, a clearer conversation"
            title="Health testing, close to home."
            description="Find a place for your next assessment. Compare what is measured, how the visit works, and the questions to ask before you book."
          />
          <div className="p-directory-callout">
            <MapPin size={22} />
            <p>
              Burlington & South Burlington, Vermont · Your profile:{" "}
              {profile.location || "location not entered"}. This preview uses a
              fixed local directory.
            </p>
          </div>
          <label className="p-field p-testing-filter">
            Assessment type
            <select
              aria-label="Assessment type"
              value={selected}
              onChange={(e) => selectTest(e.target.value)}
            >
              <option value="all">All assessments</option>
              {Object.entries(testingTypes).map(([key, t]) => (
                <option key={key} value={key}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <p className="p-small" role={v3 ? "status" : undefined}>
        {visible.length}{" "}
        {visible.length === 1 ? "local option" : "local options"} ·{" "}
        {v3
          ? "Sample listings only. No appointments are booked here."
          : "Preview fees below; confirm current pricing, suitability, and availability before a visit."}
      </p>
      <div className="p-testing-cards">
        {visible.map((r) => (
          <article className="p-surface p-testing-card" key={r.id} id={r.id}>
            <div>
              <Label>{r.category}</Label>
              <h2>{r.name}</h2>
              <p>
                <MapPin size={16} aria-hidden="true" /> {r.place}
              </p>
              <p>{r.summary}</p>
              <dl className="p-practical-list">
                <div>
                  <dt>Assessment</dt>
                  <dd>{r.format}</dd>
                </div>
                <div>
                  <dt>Visit length</dt>
                  <dd>{r.duration}</dd>
                </div>
                <div>
                  <dt>Sample fee</dt>
                  <dd>{r.price}</dd>
                </div>
              </dl>
              <StackButton id={"testing:" + r.id} />
            </div>
            <div>
              <h3>A little about the practice</h3>
              <p>{r.story}</p>
              <details>
                <summary>Visit details & questions to ask</summary>
                <h4>What the visit includes</h4>
                <ul>
                  {r.includes.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <h4>Before you go</h4>
                <p>{r.preparation}</p>
                <p>{r.confirm}</p>
                <p>
                  Contact the practice to confirm availability, exact service,
                  total fees, and any ordering or referral requirements.
                  Appointment requests are not enabled in this preview.
                </p>
              </details>
              <div className="p-actions">
                <PLink
                  className="p-text-link"
                  to={
                    "/my-health/" + r.type + (v3 ? "?date=" + dates.at(-1) : "")
                  }
                >
                  {v3
                    ? "View a sample " +
                      (r.type === "vo2-max"
                        ? "VO₂ max"
                        : r.type === "dexa"
                          ? "DEXA"
                          : "blood") +
                      " report"
                    : "Review your current report"}
                </PLink>
                <PLink
                  className="p-text-link"
                  to={
                    "/find-care?type=Primary%20care" +
                    (v3 ? "&assessment=" + r.type : "")
                  }
                >
                  {v3
                    ? "Find primary care"
                    : "Discuss timing with a care provider"}
                </PLink>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="p-note">
        A comparison starts with a clear question. Peer position alone does not
        determine whether another test is needed. Confirm the purpose and timing
        with your care team.
      </div>
    </div>
  );
}
function Resources() {
  return (
    <div className="p-container p-page">
      <Breadcrumb items={[{ label: "Healthy Living Resources" }]} />
      <Intro
        title="Healthy Living Resources"
        description="Find resources for balanced meals, nutrition, exercise, mobility, restorative sleep, and preventive care."
        action={
          <ButtonLink secondary to="/learn?topic=Sleep+%26+rest">
            Read sleep guides
          </ButtonLink>
        }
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
              Discover markets, grocers, and meal services around Burlington,
              Vermont.
            </p>
            <span className="p-text-link">Explore food resources</span>
          </div>
        </PLink>
        <PLink className="p-resource-tile" to="/resources/testing">
          <div className="p-ingredient-visual" aria-hidden="true">
            <Activity size={100} strokeWidth={0.6} />
          </div>
          <div>
            <Label>A fresh starting point</Label>
            <h2>Health testing, close to home.</h2>
            <p>
              Explore local fitness, body composition, and blood testing.
              Compare methods, visit details, and sample fees.
            </p>
            <span className="p-text-link">Find local health testing</span>
          </div>
        </PLink>
        <PLink className="p-resource-tile" to="/resources/movement">
          <img
            src={asset("strength")}
            alt="A person practicing strength training"
            width="800"
            height="500"
          />
          <div>
            <Label>Move, recover, repeat</Label>
            <h2>Movement & Recovery.</h2>
            <p>
              Explore welcoming studios, gentle classes, and outdoor groups that
              fit the way you want to move.
            </p>
            <span className="p-text-link">Explore movement & recovery</span>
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
          { label: "Healthy Living Resources", to: "/resources" },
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
          { label: "Healthy Living Resources", to: "/resources" },
          { label: "Supplements", to: "/resources/supplements" },
          { label: s.name },
        ]}
      />
      <Intro
        eyebrow="Ingredient explainer · Educational demonstration"
        title={s.name}
        description={s.summary}
      />
      {s.id !== "supplement-labels" && (
        <div className="p-stack-profile-action">
          <StackButton id={"supplements:" + s.id} />
        </div>
      )}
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
  const { profile, v3 } = useApp(),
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
          { label: "Healthy Living Resources", to: "/resources" },
          { label: "Food & local resources" },
        ]}
      />
      <Intro
        eyebrow="Food & local resources"
        title="Everyday food. A little easier."
        description="Meet the people feeding your neighborhood. Explore their menus, ingredients, and the stories behind the food."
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
          {v3 ? "Sample allergy note" : "Your allergy note"}:{" "}
          {profile.allergies}. Review each kitchen’s ingredient and preparation
          details, and confirm cross-contact before choosing.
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
              alt={f.imageAlt}
              width="600"
              height="400"
            />
            <div>
              <Label>{f.category}</Label>
              <h2>{f.name}</h2>
              <p>
                {f.place}, VT · {f.delivery}
              </p>
              <p>{f.summary}</p>
              <div className="p-food-preview">
                <span>{f.menu.length} menu favorites</span>
                <span>
                  From ${Math.min(...f.menu.map((d) => d.price)).toFixed(2)}
                </span>
              </div>
              <p className="p-small">{f.tagline}</p>
              <span className="p-text-link">
                Meet the kitchen & explore the menu
              </span>
            </div>
          </PLink>
        ))}
      </div>
      {!records.length && (
        <div className="p-empty">
          <h2>No matches just yet.</h2>
          <p>Choose a broader location, food preference, or delivery option.</p>
        </div>
      )}
      <p className="p-note">
        {v3 ? "Sample profile location" : "Your profile location"}:{" "}
        {profile.location || "not provided"}. Currently exploring Burlington and
        South Burlington.
      </p>
    </div>
  );
}
function FoodDetail() {
  const { id } = useParams(),
    f = foods.find((f) => f.id === id);
  const [filter, setFilter] = useState("All dishes");
  if (!f) return <Missing />;
  const visible = f.menu.filter(
    (d) =>
      filter === "All dishes" ||
      (filter === "Protein 20g+" && d.protein >= 20) ||
      d.tags.includes(filter),
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Healthy Living Resources", to: "/resources" },
          { label: "Food", to: "/resources/food" },
          { label: f.name },
        ]}
      />
      <Intro
        eyebrow={f.category + " · " + f.place + ", Vermont"}
        title={f.name}
        description={f.summary}
        action={
          <a className="p-button" href="#vendor-menu">
            Explore the menu
          </a>
        }
      />
      <div className="p-stack-profile-action">
        <StackButton id={"food:" + f.id} />
      </div>
      <figure className="p-vendor-cover">
        <img
          src={asset(f.image)}
          alt={f.imageAlt}
          width="1400"
          height="720"
          fetchPriority="high"
        />
        <figcaption>{f.tagline}</figcaption>
      </figure>
      <nav className="p-profile-jumps" aria-label="Vendor sections">
        <a href="#vendor-story">Our story</a>
        <a href="#vendor-menu">On the menu</a>
        <a href="#vendor-details">Pickup & delivery</a>
        <a href="#vendor-questions">Common questions</a>
      </nav>
      <section className="p-vendor-story" id="vendor-story">
        <div>
          <Label>Meet the people behind your food</Label>
          <h2>{f.tagline}</h2>
          <div className="p-founder-line">
            <span className="p-founder-monogram" aria-hidden="true">
              {f.name.charAt(0)}
            </span>
            <div>
              <strong>{f.founder}</strong>
              <span>
                Founded {f.founded} · {f.place}, Vermont
              </span>
            </div>
          </div>
        </div>
        <div>
          {f.story.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="p-vendor-philosophy">{f.philosophy}</p>
          <div className="p-profile-tags">
            {f.specialties.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      </section>
      <section id="vendor-menu" className="p-vendor-menu">
        <div className="p-section-row">
          <div>
            <Label>Made for everyday life</Label>
            <h2>On the menu.</h2>
          </div>
          <p>Seasonal favorites, with the details close at hand.</p>
        </div>
        <div className="p-topic-chips" role="group" aria-label="Filter menu">
          {["All dishes", "Plant-based", "Vegetarian", "Protein 20g+"].map(
            (v) => (
              <button
                key={v}
                aria-pressed={filter === v}
                onClick={() => setFilter(v)}
              >
                {v}
              </button>
            ),
          )}
        </div>
        <p className="p-small p-nutrition-note">
          Nutrition is estimated per listed serving and varies with ingredients
          and portion size.
        </p>
        <div className="p-menu-grid">
          {visible.map((d) => (
            <DishCard key={d.id} dish={d} />
          ))}
        </div>
        {!visible.length && (
          <div className="p-empty">
            <h3>No dishes match this filter.</h3>
            <p>Choose another option to explore the rest of the menu.</p>
          </div>
        )}
      </section>
      <div className="p-detail-grid p-vendor-bottom" id="vendor-details">
        <article className="p-surface p-prose">
          <Label>The practical details</Label>
          <h2>A little easier to plan.</h2>
          <dl className="p-practical-list">
            <div>
              <dt>Find us</dt>
              <dd>{f.neighborhood}</dd>
            </div>
            <div>
              <dt>Opening hours</dt>
              <dd>{f.hours}</dd>
            </div>
            <div>
              <dt>How to order</dt>
              <dd>{f.ordering}</dd>
            </div>
            <div>
              <dt>Service area</dt>
              <dd>{f.serviceArea}</dd>
            </div>
            <div>
              <dt>Pickup & delivery fees</dt>
              <dd>{f.deliveryFee}</dd>
            </div>
            <div>
              <dt>Minimum order</dt>
              <dd>{f.minimum}</dd>
            </div>
            <div>
              <dt>Storage & reheating</dt>
              <dd>{f.storage}</dd>
            </div>
          </dl>
        </article>
        <aside>
          <section className="p-surface p-prose">
            <Label>Ingredients & preparation</Label>
            <h2>Allergen information</h2>
            <p>{f.allergens}</p>
            <p>
              Ingredient lists describe the recipe. A dietary preference or
              omitted ingredient does not establish freedom from cross-contact.
            </p>
          </section>
          <section className="p-surface p-faq" id="vendor-questions">
            <h2>Good questions.</h2>
            {f.faq.map((q) => (
              <details key={q.q}>
                <summary>{q.q}</summary>
                <p>{q.a}</p>
              </details>
            ))}
          </section>
        </aside>
      </div>
      <PLink className="p-text-link" to="/resources/food">
        Compare other food resources
      </PLink>
    </div>
  );
}
function DishCard({ dish: d }: { dish: Dish }) {
  return (
    <article className="p-dish-card p-surface">
      <img
        src={asset(d.image)}
        alt={d.imageAlt}
        width="800"
        height="600"
        loading="lazy"
      />
      <div className="p-dish-content">
        <div className="p-profile-tags">
          {d.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <div className="p-dish-heading">
          <h3>{d.name}</h3>
          <span className="p-dish-price">${d.price.toFixed(2)}</span>
        </div>
        <p>{d.description}</p>
        <div
          className="p-macro-grid"
          role="group"
          aria-label={"Estimated nutrition for " + d.name}
        >
          {[
            [calories(d), "kcal"],
            [d.protein + " g", "Protein"],
            [d.carbs + " g", "Carbs"],
            [d.fat + " g", "Fat"],
          ].map(([v, l]) => (
            <div key={l}>
              <strong>{v}</strong>
              <span>{l}</span>
            </div>
          ))}
        </div>
        <p className="p-small p-serving">
          {d.serving} · {d.fiber} g fiber
        </p>
        <details className="p-dish-details">
          <summary>Ingredients & allergens</summary>
          <h4>Full ingredients</h4>
          <p>{d.ingredients.join(", ")}.</p>
          <h4>Recipe allergens</h4>
          <p>
            {d.allergens.length
              ? d.allergens.join(", ")
              : "No major allergens listed in the recipe. Shared-kitchen handling still applies."}
          </p>
          <p className="p-small">
            Confirm ingredients and cross-contact before choosing if you have a
            food allergy.
          </p>
        </details>
      </div>
    </article>
  );
}
function MovementIndex() {
  const [p, setP] = useSearchParams();
  const category = p.get("category") || "All activities";
  const visible = movementResources.filter(
    (r) => category === "All activities" || r.category === category,
  );
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Healthy Living Resources", to: "/resources" },
          { label: "Movement & Recovery" },
        ]}
      />
      <Intro
        eyebrow="Movement & Recovery"
        title="Make room to move. And to rest."
        description="Find a setting that feels like you: a welcoming strength studio, a gentle class, or good company on a familiar trail."
      />
      <div className="p-topic-chips" role="group" aria-label="Activity type">
        {[
          "All activities",
          "Strength",
          "Rest & mobility",
          "Outdoor movement",
        ].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => {
              const next = new URLSearchParams(p);
              next.set("category", c);
              setP(next, { replace: true });
            }}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="p-card-grid">
        {visible.map((r) => (
          <PLink
            to={"/resources/movement/" + r.id}
            key={r.id}
            className="p-food-card p-surface"
          >
            <img
              src={asset(r.image)}
              alt={r.imageAlt}
              width="700"
              height="470"
            />
            <div>
              <Label>
                {r.category} · {r.place}
              </Label>
              <h2>{r.name}</h2>
              <p>{r.summary}</p>
              <p className="p-small">
                {r.format} · From {r.offers[0].price}
              </p>
              <span className="p-text-link">
                Meet the studio & explore sessions
              </span>
            </div>
          </PLink>
        ))}
      </div>
    </div>
  );
}
function MovementDetail() {
  const { id } = useParams(),
    r = movementResources.find((r) => r.id === id);
  if (!r) return <Missing />;
  return (
    <div className="p-container p-page">
      <Breadcrumb
        items={[
          { label: "Healthy Living Resources", to: "/resources" },
          { label: "Movement & Recovery", to: "/resources/movement" },
          { label: r.name },
        ]}
      />
      <Intro
        eyebrow={r.category + " · " + r.place + ", Vermont"}
        title={r.name}
        description={r.summary}
      />
      <div className="p-stack-profile-action">
        <StackButton id={"movement:" + r.id} />
      </div>
      <figure className="p-vendor-cover">
        <img src={asset(r.image)} alt={r.imageAlt} width="1400" height="720" />
        <figcaption>{r.tagline}</figcaption>
      </figure>
      <section className="p-vendor-story">
        <div>
          <Label>The people behind the practice</Label>
          <h2>{r.tagline}</h2>
          <div className="p-founder-line">
            <div>
              <strong>{r.founder}</strong>
              <span>Founded {r.since}</span>
            </div>
          </div>
        </div>
        <div>
          <p>{r.story}</p>
          <p className="p-vendor-philosophy">{r.approach}</p>
        </div>
      </section>
      <section className="p-section">
        <Label>Find your starting point</Label>
        <h2>Ways to join in.</h2>
        <div className="p-movement-offers">
          {r.offers.map((o) => (
            <article className="p-surface" key={o.name}>
              <Label>{o.length}</Label>
              <h3>{o.name}</h3>
              <p>{o.description}</p>
              <strong>{o.price}</strong>
            </article>
          ))}
        </div>
      </section>
      <div className="p-detail-grid">
        <section className="p-surface">
          <Label>The practical details</Label>
          <h2>Before your first visit.</h2>
          <dl className="p-practical-list">
            {[
              ["Usual schedule", r.schedule],
              ["What to bring", r.bring],
              ["Format", r.format],
              ["Access & options", r.access],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="p-small">
            Confirm current sessions, prices and suitability with the organizer
            before planning a visit.
          </p>
        </section>
        <section className="p-surface p-faq">
          <h2>A few good questions.</h2>
          {r.faq.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>
      </div>
    </div>
  );
}
const stackIcons = {
  care: Heart,
  food: Leaf,
  movement: Activity,
  measurements: Activity,
  supplements: Bookmark,
  learning: BookOpen,
};
function StackButton({ id }: { id: string }) {
  const { stackIds, toggleStack } = useApp();
  const active = stackIds.includes(id);
  return (
    <button
      className="p-button p-secondary"
      aria-pressed={active}
      onClick={() => toggleStack(id)}
    >
      {active ? <Check size={17} /> : <Bookmark size={17} />}{" "}
      {active ? "In your pillars" : "Add to your pillars"}
    </button>
  );
}
function StackPage() {
  const { profile, stackIds, toggleStack, stackNotes, setStackNotes, kit, v3 } =
    useApp();
  const [params, setParams] = useSearchParams();
  const requested = params.get("view"),
    view =
      requested === "list" || requested === "neighborhood"
        ? requested
        : "orbit";
  const [curating, setCurating] = useState(false),
    [active, setActive] = useState<StackCategory | "all">("all"),
    [mapSelected, setMapSelected] = useState("care:mira-chen");
  const selected = stackResources.filter((r) => stackIds.includes(r.id));
  const pins = selected.filter((r) => r.x !== undefined);
  const focus = pins.find((r) => r.id === mapSelected) || pins[0];
  function setView(next: string) {
    const p = new URLSearchParams(params);
    p.set("view", next);
    setParams(p, { preventScrollReset: true });
  }
  function jump(category: StackCategory) {
    setActive(category);
    document.getElementById("stack-details")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }
  return (
    <div className="p-container p-page p-stack-page">
      <Breadcrumb items={[{ label: "Your Pillars of Health" }]} />
      <Intro
        eyebrow={
          v3 ? "Fictional example · " + profile.name : "Your life, connected"
        }
        title="Your Pillars of Health"
        description="The people, places, food, and everyday practices that support the life you want to live. All together, with you at the center."
        action={
          <button
            className="p-button p-secondary"
            onClick={() => setCurating(true)}
          >
            <SlidersHorizontal size={17} />
            Curate your pillars
          </button>
        }
      />
      <div
        className="p-stack-view-controls"
        role="group"
        aria-label="Pillars of Health view"
      >
        {[
          ["orbit", "Around Me"],
          ["list", "My List"],
          ["neighborhood", "Near Home"],
        ].map(([id, name]) => (
          <button
            key={id}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {name}
          </button>
        ))}
      </div>
      {view === "orbit" && (
        <section
          className="p-stack-orbit"
          aria-label="Your health resources arranged around you"
        >
          <svg
            className="p-orbit-lines"
            viewBox="0 0 1000 700"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <ellipse cx="500" cy="350" rx="300" ry="266" />
            {[
              [500, 84],
              [800, 210],
              [800, 490],
              [500, 616],
              [200, 490],
              [200, 210],
            ].map(([x, y], i) => (
              <path key={i} d={`M500 350 Q${(500 + x) / 2} ${y} ${x} ${y}`} />
            ))}
          </svg>
          <div className="p-stack-person">
            <div className="p-person-halo">
              <UserRound size={94} strokeWidth={0.8} />
            </div>
            <h2>{profile.name}</h2>
            <p>{profile.goals}</p>
            <PLink to="/my-health/profile">
              {v3 ? "Sample profile" : "Your profile"}
            </PLink>
          </div>
          {stackCategories.map((c, i) => {
            const Icon = stackIcons[c.id],
              entries = selected.filter((r) => r.category === c.id),
              count = entries.length;
            return (
              <button
                key={c.id}
                className={"p-stack-node p-node-" + i}
                onClick={() => jump(c.id)}
                aria-label={
                  c.short +
                  ": " +
                  count +
                  " " +
                  (count === 1 ? c.unit.replace(/s$/, "") : c.unit) +
                  ": " +
                  entries.map((r) => r.name).join(", ")
                }
              >
                <Icon size={24} strokeWidth={1.2} />
                <strong>{c.short}</strong>
                <span className="p-node-names">
                  {entries.length ? (
                    entries.slice(0, 2).map((r) => (
                      <span key={r.id}>
                        {(
                          {
                            "measurements:blood": "Biochemical markers",
                            "measurements:dxa": "Body composition",
                            "measurements:fitness": "VO₂peak",
                            "learning:strength": "Everyday strength",
                            "learning:sleep": "An evening routine",
                          } as Record<string, string>
                        )[r.id] || r.name.split(",")[0]}
                      </span>
                    ))
                  ) : (
                    <span>A little room to grow</span>
                  )}
                  {entries.length > 2 && (
                    <small>+{entries.length - 2} more</small>
                  )}
                </span>
              </button>
            );
          })}
          <span className="p-orbit-caption">
            A full life has more than one kind of support.
          </span>
        </section>
      )}
      {view === "neighborhood" && (
        <section className="p-neighborhood">
          <div
            className="p-neighborhood-map"
            role="group"
            aria-label="A conceptual neighborhood view of your resources"
          >
            <div className="p-neighborhood-ground" aria-hidden="true">
              <span className="p-lake-shape" />
              <span className="p-map-road p-road-a" />
              <span className="p-map-road p-road-b" />
              <span className="p-map-road p-road-c" />
              <span className="p-map-park" />
            </div>
            <div className="p-map-home">
              <UserRound size={24} />
              <strong>Home</strong>
              <span>{profile.name}</span>
            </div>
            {pins.map((r) => {
              const Icon = stackIcons[r.category];
              return (
                <button
                  className={
                    "p-map-pin" +
                    (focus?.id === r.id ? " p-map-pin-active" : "")
                  }
                  key={r.id}
                  style={{ left: r.x + "%", top: r.y + "%" }}
                  onClick={() => setMapSelected(r.id)}
                  aria-label={r.name + ", " + r.time}
                >
                  <Icon size={17} />
                  <span>{r.name}</span>
                </button>
              );
            })}
            <div className="p-map-key">
              <span>Care</span>
              <span>Food</span>
              <span>Movement</span>
            </div>
          </div>
          <aside className="p-neighborhood-inspector">
            {focus ? (
              <>
                <Label>Around your home</Label>
                <h2>{focus.name}</h2>
                <p>{focus.subtitle}</p>
                <div className="p-travel-time">
                  <MapPin size={20} />
                  <strong>
                    {focus.time === "To your door"
                      ? focus.time
                      : "About " + focus.time}
                  </strong>
                </div>
                <p>{focus.place}</p>
                <p>{stackNotes[focus.id] || focus.routine}</p>
                <PLink className="p-text-link" to={focus.route}>
                  Explore this resource
                </PLink>
              </>
            ) : (
              <>
                <h2>A place for your people.</h2>
                <p>
                  Add a care practice, kitchen, or movement resource to see it
                  around home.
                </p>
                <button className="p-button" onClick={() => setCurating(true)}>
                  Add a resource
                </button>
              </>
            )}
            <p className="p-small">
              Burlington-area planning view. Relative positions and travel times
              are illustrative, rather than live routes or directions.
            </p>
          </aside>
        </section>
      )}
      <section className="p-stack-details" id="stack-details">
        <div className="p-section-row">
          <div>
            <Label>
              {view === "list"
                ? "The complete picture"
                : "The details, close at hand"}
            </Label>
            <h2>
              {view === "list"
                ? "Your pillars at a glance."
                : "What surrounds you."}
            </h2>
          </div>
          <button className="p-text-link" onClick={() => setCurating(true)}>
            Add or remove resources
          </button>
        </div>
        <div className="p-topic-chips" role="group" aria-label="Health pillars">
          <button
            aria-pressed={active === "all"}
            onClick={() => setActive("all")}
          >
            All six areas
          </button>
          {stackCategories.map((c) => (
            <button
              key={c.id}
              aria-pressed={active === c.id}
              onClick={() => setActive(c.id)}
            >
              {c.short}
            </button>
          ))}
        </div>
        {!selected.length && (
          <div className="p-empty">
            <h3>Your pillars can start small.</h3>
            <p>
              Add one person, place, or practice that makes everyday life a
              little better.
            </p>
            <button className="p-button" onClick={() => setCurating(true)}>
              Choose a resource
            </button>
          </div>
        )}
        <div className="p-stack-category-grid">
          {stackCategories
            .filter((c) => active === "all" || c.id === active)
            .map((c) => {
              const entries = selected.filter((r) => r.category === c.id),
                Icon = stackIcons[c.id];
              return (
                <section className="p-stack-category" key={c.id}>
                  <div className="p-stack-category-title">
                    <Icon size={22} strokeWidth={1.2} />
                    <div>
                      <h3>{c.name}</h3>
                      <p>{c.line}</p>
                    </div>
                  </div>
                  {entries.length ? (
                    entries.map((r) => (
                      <article className="p-stack-item p-surface" key={r.id}>
                        <div className="p-stack-item-top">
                          <div>
                            <Label>{r.subtitle}</Label>
                            <h4>
                              <PLink to={r.route}>{r.name}</PLink>
                            </h4>
                          </div>
                          <button
                            className="p-icon-button"
                            aria-label={
                              "Remove " + r.name + " from your pillars"
                            }
                            onClick={() => toggleStack(r.id)}
                          >
                            <X size={17} />
                          </button>
                        </div>
                        <p>{r.description}</p>
                        <p className="p-small">{r.detail}</p>
                        <div className="p-stack-routine">
                          <strong>Your rhythm</strong>
                          <p>{stackNotes[r.id] || r.routine}</p>
                        </div>
                        {r.category === "food" && (
                          <div className="p-stack-food-rotation">
                            <strong>On the menu</strong>
                            {foods
                              .find((f) => "food:" + f.id === r.id)
                              ?.menu.slice(0, 2)
                              .map((d) => (
                                <div key={d.id}>
                                  <img
                                    src={asset(d.image)}
                                    alt={d.imageAlt}
                                    width="100"
                                    height="100"
                                    loading="lazy"
                                  />
                                  <div>
                                    <span>{d.name}</span>
                                    <small>
                                      {calories(d)} kcal · {d.protein} g protein
                                      · {d.carbs} g carbs · {d.fat} g fat
                                    </small>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                        <details className="p-stack-note-editor">
                          <summary>Edit your routine note</summary>
                          <label className="p-field">
                            What belongs in your everyday rhythm?
                            <textarea
                              value={stackNotes[r.id] ?? r.routine}
                              maxLength={350}
                              onChange={(e) =>
                                setStackNotes({
                                  ...stackNotes,
                                  [r.id]: e.target.value,
                                })
                              }
                            />
                          </label>
                          <p className="p-small">Saved in this browser tab.</p>
                        </details>
                        <PLink className="p-text-link" to={r.route}>
                          View the full details
                        </PLink>
                      </article>
                    ))
                  ) : (
                    <div className="p-stack-empty-area">
                      <p>Nothing here yet. A little room to grow.</p>
                      <button
                        className="p-text-link"
                        onClick={() => setCurating(true)}
                      >
                        Choose a resource
                      </button>
                    </div>
                  )}
                </section>
              );
            })}
        </div>
      </section>
      {curating && (
        <Modal
          title="Choose what goes in your pillars"
          close={() => setCurating(false)}
        >
          <p>
            Keep the people, places and references that belong in your everyday
            life. Add or remove a resource at any time.
          </p>
          <div className="p-stack-curator">
            {stackCategories.map((c) => (
              <fieldset key={c.id}>
                <legend>{c.short}</legend>
                {stackResources
                  .filter((r) => r.category === c.id)
                  .map((r) => (
                    <label className="p-checkbox" key={r.id}>
                      <input
                        type="checkbox"
                        checked={stackIds.includes(r.id)}
                        onChange={() => toggleStack(r.id)}
                      />
                      <span>
                        <strong>{r.name}</strong>
                        <small>{r.subtitle}</small>
                      </span>
                    </label>
                  ))}
              </fieldset>
            ))}
          </div>
          <button className="p-button" onClick={() => setCurating(false)}>
            Return to your pillars
          </button>
        </Modal>
      )}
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
