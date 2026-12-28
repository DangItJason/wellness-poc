import { useState } from "react";
import { ArrowRight, Check, CreditCard } from "lucide-react";

// Illustrative annual rates. No payment or enrollment service is connected.
export const annualPrice = 400;
export const addOns = [
  { id: "vo2-max", name: "VO₂ max", quantity: "2 fitness tests", price: 250 },
  {
    id: "dexa",
    name: "DEXA",
    quantity: "2 body composition scans",
    price: 250,
  },
] as const;

export type Test = "blood-tests" | (typeof addOns)[number]["id"];
export type Stage = "markers" | "plan" | "details" | "payment" | "complete";

const fields = [
  ["name", "Full name", "text"],
  ["email", "Email address", "email"],
  ["street", "Street address", "text"],
  ["apt", "Apt or unit (optional)", "text"],
  ["city", "City", "text"],
  ["state", "State", "text"],
  ["zip", "ZIP code", "text"],
] as const;

export function MembershipCheckout({
  initial,
  v3,
  stage,
  change,
  close,
}: {
  initial: Test;
  v3: boolean;
  stage: Stage;
  change: (value: Stage) => void;
  close: () => void;
}) {
  const [selected, setSelected] = useState<Test[]>(
    initial === "blood-tests" ? [] : [initial],
  );
  const [details, setDetails] = useState<Record<string, string>>({});
  const extras = addOns.filter((a) => selected.includes(a.id));
  const total = extras.reduce((sum, a) => sum + a.price, annualPrice);
  const choosing = stage === (v3 ? "plan" : "details");
  const enteringDetails = stage === "details";
  const done = stage === "complete";

  return (
    <>
      {done ? (
        <p>
          No payment was taken and no membership was created. Your selections
          are shown below.
        </p>
      ) : (
        <p className="mem-demo">
          Test checkout · Use sample details only. Nothing is sent or charged.
        </p>
      )}
      <div className="mem-plan">
        <div className="mem-base">
          <span>
            <strong>Panacea membership</strong>
            <small>2 blood panels and year-round care directory access</small>
          </span>
          <strong>${annualPrice}</strong>
        </div>
        {choosing && <span className="p-label">Optional add-ons</span>}
        {(choosing ? addOns : extras).map((a) => (
          <label key={a.id}>
            {choosing && (
              <input
                type="checkbox"
                checked={selected.includes(a.id)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, a.id]
                      : selected.filter((id) => id !== a.id),
                  )
                }
              />
            )}
            <span>
              {a.name}
              <small>{a.quantity}</small>
            </span>
            <strong>+${a.price}</strong>
          </label>
        ))}
        <div className="mem-total" aria-live="polite">
          <strong>Annual total</strong>
          <strong>${total}</strong>
        </div>
      </div>
      {stage === "plan" ? (
        <button className="p-button mem-next" onClick={() => change("details")}>
          Continue to details <ArrowRight size={16} />
        </button>
      ) : done ? (
        <button className="p-button mem-next" onClick={close}>
          Done <Check size={16} />
        </button>
      ) : (
        <form
          key={stage}
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            if (!enteringDetails) setDetails({});
            change(enteringDetails ? "payment" : "complete");
          }}
        >
          {enteringDetails ? (
            <fieldset className="mem-fields">
              <legend>Your details</legend>
              {fields.map(([key, label, type]) => (
                <label key={key} className={"mem-field-" + key}>
                  {label}
                  <input
                    required={key !== "apt"}
                    type={type}
                    value={details[key] ?? ""}
                    maxLength={key === "zip" ? 5 : 100}
                    pattern={
                      key === "zip"
                        ? "[0-9]{5}"
                        : type === "text"
                          ? ".*\\S.*"
                          : undefined
                    }
                    title={
                      key === "zip" ? "Enter a five-digit ZIP code" : undefined
                    }
                    inputMode={key === "zip" ? "numeric" : undefined}
                    onChange={(e) =>
                      setDetails({ ...details, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
            </fieldset>
          ) : (
            <>
              <div className="mem-billing">
                <strong>Billing address</strong>
                <button
                  type="button"
                  className="mem-link"
                  onClick={() => change("details")}
                >
                  Edit details
                </button>
                <p>
                  {details.name} · {details.email}
                  <br />
                  {[details.street, details.apt]
                    .filter(Boolean)
                    .join(" ")}, {details.city}, {details.state} {details.zip}
                </p>
              </div>
              <fieldset className="mem-fields">
                <legend>Payment</legend>
                <label className="mem-field-card">
                  <CreditCard size={17} aria-hidden="true" /> Test card number
                  <input readOnly value="4242 4242 4242 4242" />
                </label>
                <label>
                  Expiration
                  <input readOnly value="12 / 34" />
                </label>
                <label>
                  Security code
                  <input readOnly value="123" />
                </label>
              </fieldset>
            </>
          )}
          <button className="p-button mem-next" type="submit">
            {enteringDetails ? "Continue to payment" : "Complete test checkout"}{" "}
            <ArrowRight size={17} />
          </button>
        </form>
      )}
    </>
  );
}
