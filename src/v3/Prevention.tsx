import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Pause, Play } from "lucide-react";
import { dates, displayDate } from "../v2/model";
import { stories, visitReport, type Story } from "./prevention-stories";
import "./prevention.css";

const reducedMotion = "(prefers-reduced-motion: reduce)";
const latest = dates.at(-1)!;

export function Prevention() {
  const { search, hash, state } = useLocation();
  const navigate = useNavigate();
  const section = useRef<HTMLElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(
    () => !state?.visitDate && !window.matchMedia(reducedMotion).matches,
  );
  const current = stories.find((s) => s.id === state?.storyId) ?? stories[0];
  const index = stories.indexOf(current);
  const selected = dates.find((day) => day === state?.visitDate) ?? latest;

  // On a direct phone refresh the web fonts can rewrap the lab lists
  // above the anchor. Align once more only if the visitor hasn't moved.
  useEffect(() => {
    if (hash !== "#prevention") return;
    const heading = section.current?.querySelector("#prevention");
    const top = window.scrollY;
    document.fonts.ready.then(() => {
      if (
        heading &&
        heading === document.activeElement &&
        window.scrollY === top
      )
        heading.scrollIntoView();
    });
  }, [hash]);

  useEffect(() => {
    const preference = window.matchMedia(reducedMotion);
    function respectMotion() {
      if (preference.matches) setPlaying(false);
    }
    let inView = false;
    function checkVisibility() {
      setVisible(inView && !document.hidden);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.35;
        checkVisibility();
      },
      { threshold: 0.35 },
    );
    observer.observe(section.current!);
    document.addEventListener("visibilitychange", checkVisibility);
    preference.addEventListener("change", respectMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", checkVisibility);
      preference.removeEventListener("change", respectMotion);
    };
  }, []);

  // Replace this entry so Back restores the photograph, reading and focus
  // without stepping through every story or moving the other review pane.
  function select(story: Story, visitDate = latest, manual = true) {
    if (manual) setPlaying(false);
    navigate(
      { search, hash },
      {
        state: { ...state, storyId: story.id, visitDate },
        replace: true,
        preventScrollReset: true,
      },
    );
  }

  function step(direction: number, from = index) {
    return stories[(from + direction + stories.length) % stories.length];
  }

  const advance = useEffectEvent(() => {
    // Leave time to read the visit, and never interrupt an open menu or
    // someone pointing at a result. A manual choice pauses until Play.
    if (
      document.querySelector("#v3-menu:not([hidden]), dialog[open]") ||
      section.current?.querySelector(".v3-readings:hover, .v3-visit a:hover")
    )
      return;
    select(step(1), latest, false);
  });
  useEffect(() => {
    if (!playing || !visible || state?.dialog) return;
    const timer = window.setInterval(advance, 14000);
    return () => window.clearInterval(timer);
  }, [playing, visible, state?.dialog]);

  return (
    <section
      className="v3-year"
      aria-labelledby="prevention"
      aria-roledescription="carousel"
      ref={section}
      onPointerDown={(event) => {
        if (
          !event.isPrimary ||
          event.button !== 0 ||
          (event.target as Element).closest("a, button")
        )
          return;
        if (
          event.pointerType === "mouse" &&
          (event.target as Element).closest("p, h2, h3, strong, span")
        )
          return;
        if (event.pointerType === "mouse") event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerUp={(event) => {
        if (drag.current?.id !== event.pointerId) return;
        const dx = event.clientX - drag.current.x;
        const dy = event.clientY - drag.current.y;
        drag.current = null;
        if (Math.abs(dx) > Math.max(50, 2 * Math.abs(dy)))
          select(step(dx < 0 ? 1 : -1));
      }}
    >
      <div className="v3-ridge">
        {stories.map((story) => (
          <img
            key={story.id}
            draggable={false}
            data-scene={story.id}
            aria-hidden={current !== story}
            src={import.meta.env.BASE_URL + "images/" + story.photo}
            alt={story.alt}
            width="1774"
            height="887"
            loading="lazy"
          />
        ))}
      </div>
      <div className="v3-year-inner">
        <div className="v3-year-head">
          <span>Prevention over time</span>
          <div
            className="mem-controls"
            role="group"
            aria-label="Prevention stories"
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                return;
              event.preventDefault();
              // Focus moves immediately, while the router may still be
              // rendering the last selection when the next key arrives.
              const controls = Array.from(
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button[aria-pressed]",
                ),
              );
              const focused = controls.findIndex(
                (button) => button === event.target,
              );
              const next = step(
                event.key === "ArrowLeft" ? -1 : 1,
                focused < 0 ? index : focused,
              );
              select(next);
              controls[stories.indexOf(next)].focus();
            }}
          >
            {stories.map((story) => (
              <button
                key={story.id}
                type="button"
                aria-label={`Show ${story.name}’s story`}
                title={story.name}
                aria-pressed={current === story}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible"))
                    setPlaying(false);
                }}
                onClick={() => select(story)}
              />
            ))}
            <button
              type="button"
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? (
                <Pause size={13} fill="currentColor" />
              ) : (
                <Play size={13} fill="currentColor" />
              )}
            </button>
          </div>
        </div>
        <span className="sr-only" aria-live={playing ? "off" : "polite"}>
          {current.name}’s story, {index + 1} of {stories.length}.{" "}
          {current.title} {current.emphasis}
        </span>
        <div
          className="v3-year-slides"
          onFocus={(event) => {
            if (event.target.matches("a, button")) setPlaying(false);
          }}
        >
          {stories.map((story) => (
            <div
              key={story.id}
              aria-hidden={story !== current}
              inert={story !== current}
              className="v3-year-slide"
            >
              <div className="v3-year-intro">
                <h2
                  id={story === current ? "prevention" : undefined}
                  tabIndex={-1}
                >
                  {story.title} <em>{story.emphasis}</em>
                </h2>
                <p>{story.intro}</p>
              </div>
              <VisitTimeline
                story={story}
                active={story === current}
                date={story === current ? selected : latest}
                choose={(date) => select(story, date)}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VisitTimeline({
  story,
  active,
  date,
  choose,
}: {
  story: Story;
  active: boolean;
  date: string;
  choose: (date: string) => void;
}) {
  const { marker, name } = story;
  const { values, unit, kind } = marker;
  const highest = Math.max(...values);
  const lowest = Math.min(...values);
  const positions = values.map(
    (value) => (100 * (highest - value)) / (highest - lowest || 1),
  );
  const visit = story.visits[dates.indexOf(date)];
  const noteId = "visit-note-" + story.id;
  return (
    <div className="v3-year-story">
      <div>
        <div className="v3-year-key">
          <strong>
            {marker.name} · {unit}
          </strong>
          <span>Fictional example</span>
        </div>
        <p className="v3-year-hint">
          {kind === "vo2-max" && "VO₂ max add-on · "}
          {kind === "dexa" && "DEXA add-on · "}
          Select a date to follow {name}’s care.
        </p>
        <div
          className="v3-readings"
          role="group"
          aria-label={`Choose a result to read about ${name}’s visit`}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              points={positions.map((y, i) => `${i * 50},${y}`).join(" ")}
              vectorEffect="non-scaling-stroke"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          {dates.map((day, i) => (
            <button
              key={day}
              type="button"
              aria-pressed={day === date}
              aria-controls={noteId}
              onClick={() => choose(day)}
            >
              <span style={{ top: positions[i] + "%" }}>
                <b>
                  {values[i].toFixed(marker.precision ?? 0)}
                  <span className="sr-only"> {unit}</span>
                </b>
                <i aria-hidden="true" />
                <time dateTime={day}>{displayDate(day)}</time>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="v3-visit">
        <div id={noteId} aria-live="polite" aria-atomic="true">
          <h3>{visit.title}</h3>
          <p>{visit.note}</p>
        </div>
        <Link
          id={active ? "visit-report" : undefined}
          to={visitReport(story, date)}
        >
          {story.reportLabel} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
