import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import {
  dates,
  displayDate,
  initialProfile,
  measures,
  providerRecords,
  type Kind,
} from "../v2/model";
import { reportNames, useDialogHistory } from "./navigation";
import { storyExcerpt } from "./prevention-stories";
import "./sharing.css";

// These are the only records the preview can resolve. Even a matching date
// never reads the user's profile, an import, or the tab's report store.
const recipients = providerRecords.filter((r) => r.type === "Primary care");
const reports = (Object.keys(reportNames) as Kind[]).flatMap((kind) =>
  [...dates].reverse().map((date) => ({
    id: kind + ":" + date,
    kind,
    date,
    label: reportNames[kind] + " · " + displayDate(date),
  })),
);

type Defaults = {
  storyId?: string;
  recipientId?: string;
  kind?: Kind;
  date?: string;
};

export function PreviewSharing({
  className = "p-text-link",
  ...defaults
}: Defaults & { className?: string }) {
  const [opener, setOpener] = useState<HTMLButtonElement | null>(null);
  const { active, open, close } = useDialogHistory("sharing");
  return (
    <>
      <button
        ref={setOpener}
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={open}
      >
        Preview sharing
      </button>
      {opener &&
        active &&
        createPortal(
          <SharingDialog {...defaults} opener={opener} close={close} />,
          opener.closest(".panacea-v3")!,
        )}
    </>
  );
}

function SharingDialog({
  storyId,
  recipientId = "lake-primary",
  kind = "blood-tests",
  date = dates.at(-1),
  opener,
  close,
}: Defaults & { opener: HTMLButtonElement; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const disclosure = useId();
  const [recipient, setRecipient] = useState(
    () => recipients.find((r) => r.id === recipientId) ?? recipients[0],
  );
  const excerpt = storyExcerpt(storyId ?? null, kind);
  const available = excerpt ? reports.filter((r) => r.kind === kind) : reports;
  const [report, setReport] = useState(
    () =>
      available.find((r) => r.kind === kind && r.date === date) ?? available[0],
  );
  const [excluded, setExcluded] = useState<string[]>([]);
  const rows = excerpt
    ? [excerpt.marker]
    : measures.filter((m) => m.kind === report.kind);
  const selected = rows.filter((m) => !excluded.includes(m.id));
  const index = dates.indexOf(report.date);

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => {
      element.close();
      if (opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  return (
    <dialog
      ref={dialog}
      aria-label="Preview sharing"
      aria-describedby={disclosure}
      className="p-modal v3-sharing"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div>
        <div className="p-modal-top">
          <h2>Preview sharing</h2>
          <button
            type="button"
            className="p-icon-button"
            aria-label="Close preview"
            onClick={close}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        <p id={disclosure}>
          Sample network · Sharing preview · Nothing will be sent.
        </p>

        <div className="v3-share-grid">
          <div className="v3-share-options">
            <label className="p-field">
              Recipient
              <select
                value={recipient.id}
                onChange={(event) =>
                  setRecipient(recipients[event.target.selectedIndex])
                }
              >
                {recipients.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.practice}
                  </option>
                ))}
              </select>
            </label>
            <label className="p-field">
              Sample report
              <select
                value={report.id}
                onChange={(event) => {
                  setReport(available[event.target.selectedIndex]);
                  setExcluded([]);
                }}
              >
                {available.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <details>
              <summary>
                Choose results ({selected.length} of {rows.length})
              </summary>
              {rows.map((row) => (
                <label key={row.id} className="p-checkbox">
                  <input
                    type="checkbox"
                    checked={!excluded.includes(row.id)}
                    onChange={(event) =>
                      setExcluded(
                        event.target.checked
                          ? excluded.filter((id) => id !== row.id)
                          : [...excluded, row.id],
                      )
                    }
                  />
                  {row.name}
                </label>
              ))}
            </details>
            <p>
              Only fictional results are available. Imported files and profile
              edits stay out of the preview.
            </p>
          </div>

          <section
            className="v3-share-sheet"
            aria-label="What your doctor would see"
            aria-live="polite"
          >
            <h3>What your doctor would see</h3>
            <strong>{recipient.practice}</strong>
            <p>
              {recipient.name !== recipient.practice && recipient.name + " · "}
              {recipient.place}, VT
            </p>
            <p>
              {excerpt?.name ?? initialProfile.name} · {report.label}
              {excerpt && " · Excerpt"}
            </p>
            {selected.length === 0 && <p>No results selected.</p>}
            <dl>
              {selected.map((m) => (
                <div key={m.id}>
                  <dt>{m.name}</dt>
                  <dd>
                    {m.values[index].toFixed(m.precision ?? 0)} {m.unit}
                  </dd>
                  {m.id === "ldl" && index > 0 && (
                    <dd className="v3-share-prior">
                      <span>Prior LDL · {displayDate(dates[index - 1])}</span>
                      <span>
                        {m.values[index - 1]} {m.unit}
                      </span>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
            {selected.some((m) => m.id === "hba1c") && (
              <p>HbA1c was included by clinician request.</p>
            )}
          </section>
        </div>

        <button type="button" className="p-button p-secondary" onClick={close}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
