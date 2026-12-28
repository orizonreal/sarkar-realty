"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react";
import type { ProjectCard } from "@/lib/cards";
import { calculateCost, decimal, digits, emptyCost, grouped, type CostInput } from "@/lib/cost";
import { formatRupees } from "@/lib/format";
import { track } from "@/lib/track";
import { whatsappUrl } from "@/lib/whatsapp";

export type CostHome = Pick<ProjectCard, "slug" | "name" | "priceNote" | "taxNote"> & { homePrices: { tag: string; label: string; from: number | null }[] };

export const Labelled = ({ id, label, wide, children }: { id: string; label: string; wide?: boolean; children: ReactNode }) => (
  <div className={`min-w-0 ${wide ? "col-span-full" : ""}`}>
    <label htmlFor={id} className="label">
      {label}
    </label>
    {children}
  </div>
);

/** Price, then taxes and charges, then the loan and its EMI. Rates are never filled in for the buyer. */
export function CostPlanner({ homes, start }: { homes: CostHome[]; start?: string }) {
  const uid = useId();
  const options = homes.flatMap((p) => p.homePrices.filter((h) => h.from !== null && !(h.tag === "3" && p.homePrices.some((x) => x.tag === "bungalow"))).map((h) => ({ id: `${p.slug}:${h.tag}`, label: h.tag === "bungalow" ? "bungalow" : h.label, price: h.from!, project: p })));
  // On a project's own page its name goes without saying
  const full = (o: (typeof options)[number]) => `${o.project.name}, ${o.label}`;
  const first = options.find((o) => o.id.startsWith(`${start ?? ""}:`)) ?? options[0];
  const [home, setHome] = useState(first?.id ?? "");
  const [c, setC] = useState<CostInput>({ ...emptyCost, price: first ? String(first.price) : "" });
  const set = (change: Partial<CostInput>) => setC((now) => ({ ...now, ...change }));
  const chosen = options.find((o) => o.id === home);
  const r = calculateCost(c);
  const id = (name: string) => `${uid}-${name}`;

  // On a slow connection people can fill this in before the scripts load. Their figures stay on screen, so the
  // total must use them too.
  const form = useRef<HTMLFormElement>(null);
  const readEarly = useEffectEvent(() => {
    const typed = (key: string) => form.current!.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-cost="${key}"]`)!.value;
    const picked = options.find((o) => o.id === typed("home"));
    const typedPrice = digits(typed("price"));
    // Another home was chosen, or a price was typed over it
    const price = picked && picked.id !== first?.id && typedPrice === String(first?.price) ? String(picked.price) : typedPrice;
    setHome(picked && price === String(picked.price) ? picked.id : "");
    setC({ price, gst: decimal(typed("gst")), stamp: decimal(typed("stamp")), other: digits(typed("other")), own: digits(typed("own")), rate: decimal(typed("rate")), years: digits(typed("years")).slice(0, 2) });
  });
  useEffect(() => readEarly(), []);

  const field = (key: keyof CostInput, label: string, placeholder: string) => {
    const money = key === "price" || key === "other" || key === "own";
    return (
      <Labelled id={id(key)} label={label}>
        <input
          id={id(key)}
          data-cost={key}
          className="field num"
          inputMode={money || key === "years" ? "numeric" : "decimal"}
          autoComplete="off"
          placeholder={placeholder}
          value={money ? grouped(c[key]) : c[key]}
          onChange={(e) => {
            const value = money ? digits(e.target.value) : key === "years" ? digits(e.target.value).slice(0, 2) : decimal(e.target.value).slice(0, 5);
            set({ [key]: value });
            if (key === "price" && chosen && value !== String(chosen.price)) setHome("");
          }}
        />
      </Labelled>
    );
  };

  const message = [
    "Hello Sarkar Realty, please check this cost estimate:",
    chosen ? full(chosen) : "My own figures",
    `Price ${formatRupees(r.price)}`,
    ...r.extras.map((e) => `${e.label} ${formatRupees(e.amount)}`),
    `Total ${formatRupees(r.total)}`,
    r.missing.length > 0 && `Not added yet: ${r.missing.join(", ")}`,
    r.emi && `EMI about ${formatRupees(r.emi.monthly)} for a loan of ${formatRupees(r.loan)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form ref={form} onSubmit={(e) => e.preventDefault()} aria-label="EMI and full cost" className="needs-js calc">
      <div className="calc-in">
        <div className="form-grid">
          <Labelled id={id("home")} label="Home">
            <select
              id={id("home")}
              data-cost="home"
              className="field"
              value={home}
              onChange={(e) => {
                setHome(e.target.value);
                const o = options.find((x) => x.id === e.target.value);
                if (o) set({ price: String(o.price) });
              }}
            >
              <option value="">My own price</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {homes.length > 1 ? full(o) : o.label}
                </option>
              ))}
            </select>
          </Labelled>
          {field("price", "Price, ₹", "")}
        </div>
        {chosen?.project.taxNote && (
          <p className="note" data-testid="cost-note">
            {chosen.project.taxNote}
          </p>
        )}
        <div className="calc-loan">
          {field("own", "Your own money, ₹", "Not added")}
          {field("rate", "Rate, %", "Bank's rate")}
          {field("years", "Years", "")}
        </div>
        <details>
          <summary className="tap" data-charges>
            Add taxes and charges
          </summary>
          <div className="calc-extra">
            {field("gst", "GST, %", "Not added")}
            {field("stamp", "Stamp duty and registration, %", "Not added")}
            {field("other", "Parking and other, ₹", "Not added")}
          </div>
        </details>
      </div>
      <div className="calc-out on-green num">
        <div aria-live="polite">
          <p>Total cost so far</p>
          <b data-testid="cost-total">{r.price ? formatRupees(r.total) : "–"}</b>
          <small data-testid="cost-missing">
            {r.missing.length ? `Not included until you add them: ${r.missing.join(", ")}.` : "Everything you added is included. Estimate only."}
          </small>
          <hr />
          <p>Monthly EMI</p>
          <b data-testid="emi-monthly">{r.emi ? formatRupees(r.emi.monthly) : "–"}</b>
          <small className="mb-4">
            {r.emi
              ? `On a loan of ${formatRupees(r.loan)}. Total interest ${formatRupees(r.emi.interest)}. Estimate only.`
              : r.price > 0 && r.loan === 0
                ? "Your own money covers the total, so there is no loan."
                : "Enter your bank's interest rate, and 1 to 40 years, to see the EMI."}
          </small>
        </div>
        <button
          type="button"
          className="btn btn-white"
          disabled={!r.price}
          onClick={() => {
            track("whatsapp_click", { place: "cost_planner", project: chosen?.project.name });
            window.open(whatsappUrl(message), "_blank", "noopener");
          }}
        >
          Check this with our team
        </button>
      </div>
    </form>
  );
}
