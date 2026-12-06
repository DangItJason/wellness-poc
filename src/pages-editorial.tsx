import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Search,
  X,
  ChevronDown,
} from "lucide-react";
import { articles, topics, type Block } from "./data/articles";
import { dateLabel } from "./data/results";
import { Photo, Story, SaveButton, Eyebrow, Action } from "./components/ui";
export type ReadingProps = { saved: string[]; toggle: (id: string) => void };
export function Learn({ saved, toggle }: ReadingProps) {
  const [params, setParams] = useSearchParams();
  const topic = params.get("topic") || "";
  const query = params.get("q") || "";
  const onlySaved = params.get("saved") === "1";
  const count = Number(params.get("count")) || 6;
  const filtered = !!(topic || query || onlySaved);
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("count");
    setParams(next, { preventScrollReset: true });
  }
  const results = articles.filter(
    (a) =>
      (!topic || a.category === topic) &&
      (!onlySaved || saved.includes(a.id)) &&
      (!query ||
        [a.title, a.deck, a.excerpt || "", a.category, ...a.tags]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  const archive = filtered ? results : articles.slice(3);
  const feature = articles[0];
  return (
    <div className="container learn">
      <section className="publication-intro">
        <Eyebrow>Learn · The journal</Eyebrow>
        <div>
          <h1>
            Understand more.
            <br />
            <span className="serif-italic">Live your way.</span>
          </h1>
          <p>
            Clear explanations for everyday health questions.
            <br className="desktop-only" /> Movement, recovery, measurements,
            and life over time.
          </p>
        </div>
        <span className="edition">
          A considered collection
          <br />
          No. 01 / 2026
        </span>
      </section>
      {!filtered && (
        <>
          <section className="featured-story" aria-label="Featured article">
            <Link
              className="feature-image"
              to={`/learn/${feature.slug}`}
              tabIndex={-1}
              aria-hidden="true"
            >
              <Photo name={feature.image} alt={feature.alt} eager />
              <span className="image-label">Movement in everyday life.</span>
            </Link>
            <div className="feature-copy">
              <div className="story-meta">
                <span>{feature.category}</span>
                <span>Featured story</span>
              </div>
              <h2>
                <Link to={`/learn/${feature.slug}`}>{feature.title}</Link>
              </h2>
              <p>{feature.deck}</p>
              <div className="feature-bottom">
                <Action secondary to={`/learn/${feature.slug}`}>
                  Read the story
                </Action>
                <span>{feature.minutes} min read</span>
                <SaveButton article={feature} saved={saved} toggle={toggle} />
              </div>
            </div>
          </section>
          <div className="supporting-stories">
            {articles.slice(1, 3).map((a) => (
              <Story
                key={a.id}
                article={a}
                saved={saved}
                toggle={toggle}
                compact
              />
            ))}
          </div>
        </>
      )}
      <section className="archive" aria-labelledby="archive-heading">
        <div className="section-heading">
          <div>
            <Eyebrow>The collection</Eyebrow>
            <h2 id="archive-heading">
              {filtered ? "Your discoveries" : "A little more to explore."}
            </h2>
          </div>
          <label className="search">
            <Search size={18} />
            <span className="sr-only">Search articles</span>
            <input
              aria-label="Search articles"
              type="search"
              placeholder="Search articles"
              value={query}
              onChange={(e) => update("q", e.target.value)}
            />
            {query && (
              <button aria-label="Clear search" onClick={() => update("q", "")}>
                <X size={17} />
              </button>
            )}
          </label>
        </div>
        <div className="discovery-controls">
          <div className="topics" role="group" aria-label="Article topics">
            <button
              aria-pressed={!topic}
              className={!topic ? "selected" : ""}
              onClick={() => update("topic", "")}
            >
              All topics
            </button>
            {topics.map((t) => (
              <button
                key={t}
                aria-pressed={topic === t}
                className={topic === t ? "selected" : ""}
                onClick={() => update("topic", t)}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            className={`saved-filter ${onlySaved ? "selected" : ""}`}
            aria-pressed={onlySaved}
            onClick={() => update("saved", onlySaved ? "" : "1")}
          >
            <Bookmark size={17} /> Saved <span>{saved.length}</span>
          </button>
        </div>
        {filtered && (
          <div className="results-line">
            <p role="status">
              {results.length} {results.length === 1 ? "article" : "articles"}{" "}
              found
            </p>
            <button
              className="text-link"
              onClick={() => setParams({}, { preventScrollReset: true })}
            >
              Clear filters <X size={16} />
            </button>
          </div>
        )}
        {archive.length ? (
          <div className="article-grid">
            {archive.slice(0, count).map((a) => (
              <Story key={a.id} article={a} saved={saved} toggle={toggle} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Bookmark size={28} />
            <h3>
              {onlySaved && !saved.length
                ? "Your reading list starts here."
                : "Nothing here just yet."}
            </h3>
            <p>
              {onlySaved && !saved.length
                ? "Save a story to come back to it later."
                : "Try another search or explore a different topic."}
            </p>
            <button
              className="button"
              onClick={() => setParams({}, { preventScrollReset: true })}
            >
              Clear filters
            </button>
          </div>
        )}
        {count < archive.length && (
          <div className="load-more">
            <button
              className="button outline"
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set("count", String(count + 6));
                setParams(next, { preventScrollReset: true });
              }}
            >
              Load more <ChevronDown size={17} />
            </button>
            <span>
              Showing {Math.min(count, archive.length)} of {archive.length}{" "}
              articles
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
function RenderBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 id={block.id}>{block.text}</h2>;
    case "h3":
      return <h3 id={block.id}>{block.text}</h3>;
    case "paragraph":
      return (
        <p>
          {block.text}
          {block.links?.map((link) => (
            <span key={link.href}>
              {" "}
              <a className="article-citation" href={link.href}>
                {link.label}
              </a>
              .
            </span>
          ))}
        </p>
      );
    case "quote":
      return <blockquote>{block.text}</blockquote>;
    case "callout":
      return (
        <aside className="article-callout">
          <span className="callout-mark">✳</span>
          <p>{block.text}</p>
        </aside>
      );
    case "list":
      return (
        <ul>
          {block.items?.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      );
    case "image":
      return (
        <figure>
          <Photo name={block.image!} alt={block.alt!} />
          <figcaption>{block.text}</figcaption>
        </figure>
      );
    case "table":
      return (
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Article table"
        >
          <table>
            <caption>Lorem ipsum, in praesentia.</caption>
            <thead>
              <tr>
                {block.rows?.[0].map((x) => (
                  <th key={x} scope="col">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows?.slice(1).map((row, i) => (
                <tr key={i}>
                  {row.map((x) => (
                    <td key={x}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
export function ArticlePage({ saved, toggle }: ReadingProps) {
  const { slug } = useParams();
  const article = articles.find((a) => a.slug === slug);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const location = useLocation();
  useEffect(() => {
    if (!article) return;
    const scroll = () => {
      if (!bodyRef.current) return;
      const r = bodyRef.current.getBoundingClientRect();
      const start = window.scrollY + r.top;
      const total = r.height - window.innerHeight + 160;
      setProgress(
        Math.min(
          100,
          Math.max(
            0,
            ((window.scrollY - start + 160) / Math.max(1, total)) * 100,
          ),
        ),
      );
      const hs = bodyRef.current.querySelectorAll("h2,h3");
      let current = hs[0]?.id || "";
      hs.forEach((el) => {
        if (el.getBoundingClientRect().top < 200) current = el.id;
      });
      setActive(current);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [article, location.pathname]);
  if (!article) return <NotFound />;
  const headings = article.blocks.filter(
    (b) => b.type === "h2" || b.type === "h3",
  );
  const toc = (
    <nav aria-label="On this page">
      {headings.map((h) => (
        <a
          key={h.id}
          className={`${active === h.id ? "active" : ""} ${h.type === "h3" ? "sub" : ""}`}
          href={`#${h.id}`}
          aria-current={active === h.id ? "location" : undefined}
        >
          {h.text}
        </a>
      ))}
    </nav>
  );
  return (
    <article className="article-page">
      <div
        className="reading-progress"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
      <header className="article-heading container">
        <Link className="back-link" to="/learn">
          <ArrowLeft size={17} /> Back to Learn
        </Link>
        <div className="article-title-row">
          <div className="article-rail">
            <span>{article.category}</span>
            <span>
              {article.status === "educational"
                ? "Educational article"
                : "Placeholder article"}
            </span>
          </div>
          <div>
            <h1>{article.title}</h1>
            <p className="article-deck">{article.deck}</p>
            <div className="article-byline">
              <span>{article.author || "POC placeholder"}</span>
              <span>
                {article.status === "educational" ? "Published " : "Demo date "}
                {dateLabel(article.date, true)}{" "}
                <span aria-hidden="true">·</span> {article.minutes} min read
              </span>
              <SaveButton article={article} saved={saved} toggle={toggle} />
            </div>
            {article.sourceChecked && (
              <p className="editorial-status">
                Sources checked {dateLabel(article.sourceChecked, true)} ·{" "}
                {article.clinicalReview}
              </p>
            )}
          </div>
        </div>
      </header>
      <div className="container">
        <Photo
          className={`article-cover cover-${article.image}`}
          name={article.image}
          alt={article.alt}
          eager
        />
        <div className="reading-layout">
          <aside className="desktop-toc">
            <Eyebrow>On this page</Eyebrow>
            {toc}
            <span className="toc-progress">{Math.round(progress)}% read</span>
          </aside>
          <div>
            <details className="mobile-toc">
              <summary>
                On this page <ChevronDown size={16} />
              </summary>
              {toc}
            </details>
            <div ref={bodyRef} className="article-body">
              {article.blocks.map((b, i) => (
                <RenderBlock key={i} block={b} />
              ))}
            </div>
            {article.assessmentInvitation && (
              <div className="article-end">
                <Eyebrow>From learning to understanding</Eyebrow>
                <h3>A closer look at your health.</h3>
                <Action secondary to="/assessments">
                  Explore assessments
                </Action>
              </div>
            )}
          </div>
        </div>
        <section className="related">
          <div className="section-heading">
            <div>
              <Eyebrow>Keep your curiosity</Eyebrow>
              <h2>A little further.</h2>
            </div>
            <Action secondary to="/learn">
              All stories
            </Action>
          </div>
          <div className="article-grid">
            {article.related
              .map((id) => articles.find((a) => a.id === id)!)
              .map((a) => (
                <Story key={a.id} article={a} saved={saved} toggle={toggle} />
              ))}
          </div>
        </section>
      </div>
    </article>
  );
}
export function NotFound() {
  return (
    <section className="container not-found">
      <Eyebrow>404 · A small detour</Eyebrow>
      <h1>
        Let’s find your
        <br />
        way back.
      </h1>
      <p>This page isn’t here. There’s still plenty to explore.</p>
      <Action to="/learn">Explore education</Action>
      <Action secondary to="/">
        Back home
      </Action>
    </section>
  );
}
