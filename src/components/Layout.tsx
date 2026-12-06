import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BRAND } from "../config";
import { articles } from "../data/articles";
import { services } from "../data/results";
export function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    setOpen(false);
    if (navigation !== "POP") window.scrollTo(0, 0);
  }, [location.pathname, navigation]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab") {
        const list = [
          toggleRef.current,
          ...Array.from(
            menuRef.current?.querySelectorAll<HTMLElement>("a") || [],
          ),
        ].filter(Boolean) as HTMLElement[];
        const first = list[0],
          last = list.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "A life well lived",
      "/learn": "Learn",
      "/assessments": "Assessments",
      "/my-health": "My Health",
      "/primary-care": "Primary care",
    };
    const path = location.pathname.replace(/\/+$/, "") || "/";
    const slug = path.split("/").at(-1);
    const article = path.startsWith("/learn/")
      ? articles.find((a) => a.slug === slug)
      : undefined;
    const service = services.find((s) => s.id === slug);
    document.title = `${article?.title || titles[path] || service?.name || "Page not found"} — ${BRAND}`;
  }, [location.pathname]);
  const nav = (
    <>
      <NavLink to="/learn">Learn</NavLink>
      <NavLink to="/assessments">Assessments</NavLink>
      <NavLink to="/my-health">My Health</NavLink>
    </>
  );
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header">
        <div className="header-inner">
          <Link className="wordmark" to="/" aria-label={`${BRAND} home`}>
            {BRAND}
            <span className="wordmark-dot">.</span>
          </Link>
          <nav aria-label="Main navigation" className="desktop-nav">
            {nav}
          </nav>
          <Link className="membership" to="/primary-care">
            Become a member <ArrowUpRight size={17} />
          </Link>
          <button
            ref={toggleRef}
            className="menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div ref={menuRef} className="mobile-menu" id="mobile-menu">
            <nav aria-label="Mobile navigation">
              {nav}
              <Link to="/primary-care">
                Become a member <ArrowUpRight />
              </Link>
            </nav>
            <p>For a life well lived.</p>
          </div>
        )}
      </header>
      <main id="main">{children}</main>
      <footer className="footer">
        <div className="footer-top">
          <Link to="/" className="wordmark">
            {BRAND}
            <span className="wordmark-dot">.</span>
          </Link>
          <p>
            A little more understanding.
            <br />A life full of possibility.
          </p>
          <nav aria-label="Footer navigation">
            <Link to="/learn">Learn</Link>
            <Link to="/assessments">Assessments</Link>
            <Link to="/my-health">My Health</Link>
            <Link to="/primary-care">Primary care</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {BRAND}
          </span>
          <span>Healthy living, thoughtfully considered.</span>
          <span>Concept preview</span>
        </div>
      </footer>
    </>
  );
}
