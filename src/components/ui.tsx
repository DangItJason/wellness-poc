import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Bookmark, Check } from "lucide-react";
import { asset } from "../config";
import type { Article } from "../data/articles";
export function Photo({
  name,
  alt,
  className = "",
  eager = false,
}: {
  name: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div
      className={`photo-fallback ${className}`}
      role="img"
      aria-label={alt}
    />
  ) : (
    <img
      className={className}
      src={asset(name)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      width="1600"
      height="1067"
    />
  );
}
export function Action({
  to,
  children,
  secondary = false,
  className = "",
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <Link
      className={`${secondary ? "text-link" : "button"} ${className}`}
      to={to}
    >
      {children}
      {secondary ? <ArrowUpRight size={18} /> : <ArrowRight size={18} />}
    </Link>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}
export function SaveButton({
  article,
  saved,
  toggle,
}: {
  article: Article;
  saved: string[];
  toggle: (id: string) => void;
}) {
  const active = saved.includes(article.id);
  return (
    <button
      className={`save-button ${active ? "is-saved" : ""}`}
      onClick={() => toggle(article.id)}
      aria-label={`${active ? "Unsave" : "Save"} ${article.title}`}
      aria-pressed={active}
    >
      {active ? <Check size={19} /> : <Bookmark size={19} />}
    </button>
  );
}
export function Story({
  article,
  saved,
  toggle,
  compact = false,
}: {
  article: Article;
  saved: string[];
  toggle: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <article className={`story ${compact ? "story-compact" : ""}`}>
      <div className="story-photo">
        <Link to={`/learn/${article.slug}`} tabIndex={-1} aria-hidden="true">
          <Photo name={article.image} alt={article.alt} />
        </Link>
        <SaveButton article={article} saved={saved} toggle={toggle} />
      </div>
      <div className="story-copy">
        <div className="story-meta">
          <span>{article.category}</span>
          <span>{article.minutes} min read</span>
        </div>
        <h3>
          <Link to={`/learn/${article.slug}`}>{article.title}</Link>
        </h3>
        {!compact && <p>{article.excerpt || article.deck}</p>}
        <Link className="story-read" to={`/learn/${article.slug}`}>
          Read article <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  );
}

export function Sparkline({
  values,
  label,
}: {
  values: number[];
  label?: string;
}) {
  const min = Math.min(...values),
    max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((v, i) => [
    10 + (i * 340) / Math.max(1, values.length - 1),
    82 - ((v - min) / range) * 64,
  ]);
  return (
    <svg
      viewBox="0 0 360 100"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d={`M${points.map((p) => p.join(" ")).join(" L")}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" fill="currentColor" />
      ))}
    </svg>
  );
}
