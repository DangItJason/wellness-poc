import { useEffect, useRef } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { dateLabel, type Metric } from "../data/results";
import guides from "../data/biomarker-guides.json";

export function BiomarkerGuide({
  metric,
  onClose,
}: {
  metric: Metric;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const guide = guides.find((item) => item.id === metric.id)!;
  useEffect(() => {
    const dialog = dialogRef.current!;
    const trigger =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    headingRef.current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialogRef}
      className="biomarker-guide"
      aria-labelledby="biomarker-guide-title"
      aria-describedby="biomarker-guide-summary"
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>(
          "button:not(:disabled), a[href]",
        );
        const first = controls[0],
          last = controls[controls.length - 1];
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === headingRef.current)
        ) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onClose={() => {
        if (!dialogRef.current?.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="biomarker-guide-content">
        <div className="biomarker-guide-toolbar">
          <span>Biomarker guide</span>
          <button
            type="button"
            className="guide-close"
            aria-label="Close biomarker guide"
            onClick={onClose}
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="biomarker-guide-body">
          <p className="eyebrow">
            {metric.category} · Reported in {metric.unit}
          </p>
          <h2 id="biomarker-guide-title" ref={headingRef} tabIndex={-1}>
            {metric.name}
          </h2>
          <p id="biomarker-guide-summary" className="guide-summary">
            {guide.summary}
          </p>
          {guide.sections.map((section) => (
            <section key={section.title}>
              <h3>{section.title}</h3>
              <p>{section.text}</p>
            </section>
          ))}
          <section className="guide-questions">
            <h3>Useful questions to ask</h3>
            <ul>
              {guide.questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </section>
          <section className="guide-source">
            <h3>Source and further reading</h3>
            <a href={guide.source.href} target="_blank" rel="noreferrer">
              {guide.source.label}
              <ArrowUpRight size={16} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <p>
              Source checked {dateLabel(guide.sourceChecked)} · AI-drafted, not
              clinically reviewed.
            </p>
          </section>
          <p className="guide-note">
            General education, not an interpretation of Jane’s illustrative
            results. Your own results need the context of your health history
            and the laboratory’s report.
          </p>
        </div>
      </div>
    </dialog>
  );
}
