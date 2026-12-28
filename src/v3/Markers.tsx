import { useLayoutEffect, useRef } from "react";
import { ArrowRight, X } from "lucide-react";
import { BloodPanels } from "../Membership";
import { markerAreas } from "../membership-panels";
import { useDialogHistory } from "./navigation";

function MarkerDialog({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    el.querySelector("h2")?.focus({ preventScroll: true });
    return () => el.close();
  }, []);
  return (
    <div className="mem-page mem-v3">
      <dialog
        ref={dialog}
        className="p-modal mem-modal v3-marker-dialog"
        aria-labelledby="marker-title"
        onKeyDown={(event) => {
          // A search field can consume Escape to clear its value first.
          if (
            event.key === "Escape" &&
            event.target instanceof HTMLInputElement
          ) {
            event.preventDefault();
            close();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="p-modal-top">
          <h2 id="marker-title" tabIndex={-1}>
            Find Your Marker
          </h2>
          <button className="p-icon-button" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <BloodPanels v3 expandAll />
      </dialog>
    </div>
  );
}

export function MarkerGrid() {
  const { active, open, close } = useDialogHistory("markers");
  return (
    <>
      <div className="v3-marker-grid">
        {markerAreas.map(({ name, markers }, index) => (
          <div className="v3-marker-group" key={name}>
            <h3>{name}</h3>
            <ul>
              {markers.map(([label]) => (
                <li key={label}>
                  <button
                    type="button"
                    value={label}
                    aria-haspopup="dialog"
                    onClick={open}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
            {index === markerAreas.length - 1 && (
              <button
                className="v3-all-tests"
                type="button"
                aria-haspopup="dialog"
                onClick={open}
              >
                See all tests <ArrowRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
      </div>
      {active && <MarkerDialog close={close} />}
    </>
  );
}
