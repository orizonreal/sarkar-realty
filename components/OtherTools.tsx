"use client";

import Link from "next/link";
import { useId, useRef, useState, type RefObject } from "react";
import { affordable, areaUnits, convertArea, decimal, digits, grouped } from "@/lib/cost";
import { formatPrice } from "@/lib/format";
import { useEarlyInput } from "@/lib/useEarlyInput";
import { Labelled } from "@/components/CostPlanner";

/** From the EMI someone can pay to the price they can look at. The rate is theirs to enter. */
export function Affordability() {
  const uid = useId();
  const [v, setV] = useState({ emi: "", own: "", rate: "", years: "20" });
  const emiRef = useRef<HTMLInputElement>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const rateRef = useRef<HTMLInputElement>(null);
  const yearsRef = useRef<HTMLInputElement>(null);
  const change = (key: keyof typeof v) => (text: string) =>
    setV((now) => ({ ...now, [key]: key === "rate" ? decimal(text).slice(0, 5) : key === "years" ? digits(text).slice(0, 2) : digits(text) }));
  useEarlyInput(emiRef, change("emi"));
  useEarlyInput(ownRef, change("own"));
  useEarlyInput(rateRef, change("rate"));
  useEarlyInput(yearsRef, change("years"));
  const complete = Object.values(v).every((x) => x !== "");
  const budget = complete ? affordable(Number(v.emi), Number(v.own), Number(v.rate), Number(v.years)) : null;
  const field = (key: keyof typeof v, ref: RefObject<HTMLInputElement | null>, label: string, placeholder: string) => (
    <Labelled id={`${uid}-${key}`} label={label}>
      <input
        ref={ref}
        id={`${uid}-${key}`}
        data-afford={key}
        className="field num"
        inputMode={key === "rate" ? "decimal" : "numeric"}
        autoComplete="off"
        placeholder={placeholder}
        value={key === "emi" || key === "own" ? grouped(v[key]) : v[key]}
        onChange={(e) => change(key)(e.target.value)}
      />
    </Labelled>
  );
  return (
    <form onSubmit={(e) => e.preventDefault()} aria-label="What can I afford?" className="needs-js calc">
      <div className="calc-in">
        <div className="form-grid">
          {field("emi", emiRef, "Monthly EMI you can pay, ₹", "For example, 45,000")}
          {field("own", ownRef, "Your own money, ₹", "For example, 15,00,000")}
          {field("rate", rateRef, "Bank's interest rate, %", "Bank's rate")}
          {field("years", yearsRef, "Years", "")}
        </div>
      </div>
      <div className="calc-out on-green num">
        <div aria-live="polite">
          <p>Estimated home budget</p>
          <b data-testid="afford-budget">{budget ? formatPrice(budget) : "–"}</b>
          <small className="mb-4">
            {budget
              ? "Estimate only. Taxes and charges are extra, and the bank decides the loan."
              : complete
                ? "Check the figures: an EMI above zero, a rate up to 50% and 1 to 40 years."
                : "Enter all four to see your budget."}
          </small>
        </div>
        {budget && budget >= 100_000 ? (
          <Link href={`/projects?max=${Math.floor(budget / 100_000)}`} className="btn btn-white">
            See matching homes
          </Link>
        ) : (
          <button type="button" className="btn btn-white opacity-70" disabled>
            See matching homes
          </button>
        )}
      </div>
    </form>
  );
}

export function AreaConverter() {
  const uid = useId();
  const [area, setArea] = useState("1000");
  const [unit, setUnit] = useState("1");
  const areaRef = useRef<HTMLInputElement>(null);
  const unitRef = useRef<HTMLSelectElement>(null);
  useEarlyInput(areaRef, (text) => setArea(decimal(text)));
  useEarlyInput(unitRef, setUnit);
  return (
    <form onSubmit={(e) => e.preventDefault()} aria-label="Area converter" className="needs-js calc">
      <div className="calc-in">
        <div className="form-grid">
          <Labelled id={`${uid}-area`} label="Area">
            <input ref={areaRef} id={`${uid}-area`} className="field num" inputMode="decimal" autoComplete="off" value={area} onChange={(e) => setArea(decimal(e.target.value))} />
          </Labelled>
          <Labelled id={`${uid}-unit`} label="Unit">
            <select ref={unitRef} id={`${uid}-unit`} className="field" value={unit} onChange={(e) => setUnit(e.target.value)}>
              {areaUnits.map((u) => (
                <option key={u.name} value={u.size}>
                  {u.name}
                </option>
              ))}
            </select>
          </Labelled>
        </div>
        <p className="note">Katha here is 720 sq ft, as used in West Bengal. Its size differs in other states.</p>
      </div>
      <div className="calc-out on-green num" aria-live="polite">
        <p>Equals</p>
        <dl className="units" data-testid="converted">
          {convertArea(Number(area) || 0, Number(unit)).map((u) => (
            <div key={u.name}>
              <dt>{u.name.replace(/^S/, "s").replace(/^A/, "a").replace(/^K/, "k")}</dt>
              <dd>{u.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </form>
  );
}
