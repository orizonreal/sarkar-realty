"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from "react";
import type { ProjectCard } from "@/lib/cards";
import { calculateCost, emptyCost, type CostInput, type Extra, type Unit } from "@/lib/cost";
import { formatPrice, formatRupees } from "@/lib/format";
import { track } from "@/lib/track";
import { whatsappUrl } from "@/lib/whatsapp";
import { MinusIcon, PlusIcon } from "@/components/icons";

const digits = (s: string) => s.replace(/\D/g, "").slice(0, 10);
const decimal = (s: string) => s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 5);
/** 8130000 -> 81,30,000 while typing */
const grouped = (s: string) => (s === "" ? "" : Number(s).toLocaleString("en-IN"));

function Row({ id, label, note, children }: { id: string; label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {children}
      {note && (
        <p id={`${id}-note`} className="num mt-1.5 text-base leading-snug text-soft">
          {note}
        </p>
      )}
    </div>
  );
}

/**
 * Price, taxes and charges in one place, then the loan and its EMI. Rates are never filled in for the buyer.
 * With `short`, phones show the home, its price and the total first. Charges and the loan open with a button each.
 */
export function CostPlanner({ homes, start, short = false }: { homes: Pick<ProjectCard, "slug" | "name" | "homePrices" | "priceNote" | "taxNote">[]; start?: string; short?: boolean }) {
  const uid = useId();
  const options = homes.flatMap((p) => p.homePrices.filter((h) => h.from !== null).map((h) => ({ id: `${p.slug}:${h.tag}`, label: `${p.name}, ${h.label}`, price: h.from!, project: p })));
  const first = options.find((o) => o.id.startsWith(`${start ?? ""}:`)) ?? options[0];
  const [home, setHome] = useState(first?.id ?? "");
  const [shown, setShown] = useState({ charges: false, loan: false });
  const [c, setC] = useState<CostInput>({ ...emptyCost, price: first ? String(first.price) : "" });
  const set = (change: Partial<CostInput>) => setC((now) => ({ ...now, ...change }));
  const chosen = options.find((o) => o.id === home);
  const r = calculateCost(c);
  const id = (name: string) => `${uid}-${name}`;

  const choose = (value: string) => {
    setHome(value);
    const o = options.find((x) => x.id === value);
    if (o) set({ price: String(o.price) });
  };

  // On a slow connection people can fill this in before the scripts load. Their figures stay on screen, so the
  // total must use them too.
  const form = useRef<HTMLFormElement>(null);
  const readEarly = useEffectEvent(() => {
    // "Add charges" or "Add loan" pressed before this started (lib/overlay.ts marks the button)
    const pressed = (part: string) => Boolean(form.current!.querySelector<HTMLElement & { srEarly?: boolean }>(`[data-part="${part}"]`)?.srEarly);
    setShown({ charges: pressed("charges"), loan: pressed("loan") });
    const typed = (key: string) => form.current!.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-cost="${key}"]`)!.value;
    const share = (key: string): Extra => {
      const unit = typed(`${key}-unit`) as Unit;
      return { unit, value: unit === "%" ? decimal(typed(key)) : digits(typed(key)) };
    };
    const picked = options.find((o) => o.id === typed("home"));
    const typedPrice = digits(typed("price"));
    // Another home was chosen, or a price was typed over it
    const price = picked && picked.id !== first?.id && typedPrice === String(first?.price) ? String(picked.price) : typedPrice;
    setHome(picked && price === String(picked.price) ? picked.id : "");
    setC({
      price,
      gst: share("gst"),
      stamp: share("stamp"),
      registration: share("registration"),
      parking: digits(typed("parking")),
      other: digits(typed("other")),
      own: digits(typed("own")),
      rate: decimal(typed("rate")),
      years: digits(typed("years")).slice(0, 2),
    });
  });
  useEffect(() => readEarly(), []);

  const money = (key: "price" | "parking" | "other" | "own", label: string, note?: ReactNode) => (
    <Row id={id(key)} label={label} note={note}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-soft">
          ₹
        </span>
        <input
          id={id(key)}
          data-cost={key}
          className="field num pl-8"
          inputMode="numeric"
          autoComplete="off"
          value={grouped(c[key])}
          placeholder={key === "price" ? "" : "Not added"}
          onChange={(e) => {
            set({ [key]: digits(e.target.value) });
            if (key === "price" && chosen && digits(e.target.value) !== String(chosen.price)) setHome("");
          }}
          aria-describedby={note ? `${id(key)}-note` : undefined}
        />
      </div>
    </Row>
  );
  const extra = (key: "gst" | "stamp" | "registration", label: string) => {
    const e: Extra = c[key];
    const amount = e.value !== "" && e.unit === "%" ? (r.price * Number(e.value)) / 100 : null;
    return (
      <Row id={id(key)} label={label} note={amount !== null ? formatRupees(amount) : undefined}>
        <div className="flex">
          <input
            id={id(key)}
            data-cost={key}
            className="field num rounded-r-none"
            inputMode="decimal"
            autoComplete="off"
            placeholder="Not added"
            value={e.unit === "%" ? e.value : grouped(e.value)}
            onChange={(ev) => set({ [key]: { ...e, value: e.unit === "%" ? decimal(ev.target.value) : digits(ev.target.value) } })}
          />
          <select
            aria-label={`${label}: percent or rupees`}
            data-cost={`${key}-unit`}
            className="field num w-[4.25rem] flex-none rounded-l-none border-l-0"
            value={e.unit}
            onChange={(ev) => set({ [key]: { unit: ev.target.value as Unit, value: "" } })}
          >
            <option>%</option>
            <option>₹</option>
          </select>
        </div>
      </Row>
    );
  };

  /** Phones only: the button that opens a part of the short version. */
  const opener = (part: "charges" | "loan", filled: boolean) =>
    short && (
      <button
        type="button"
        data-part={part}
        aria-expanded={shown[part]}
        aria-controls={id(part)}
        className="btn btn-line w-full justify-between px-5 md:hidden"
        onClick={() => setShown((now) => ({ ...now, [part]: !now[part] }))}
      >
        {shown[part] ? "Hide" : filled ? "Change" : "Add"} {part}
        {shown[part] ? <MinusIcon /> : <PlusIcon />}
      </button>
    );
  const closed = (part: "charges" | "loan") => (short && !shown[part] ? "max-md:hidden" : "");
  /** Classes for phones in the short version only. */
  const phone = (classes: string) => (short ? classes : "");

  const message = [
    "Hello Monotosh, please check this cost estimate:",
    chosen ? chosen.label : "My own figures",
    `Price ${formatRupees(r.price)}`,
    ...r.extras.map((e) => `${e.label} ${formatRupees(e.amount)}`),
    `Total ${formatRupees(r.total)}`,
    r.missing.length > 0 && `Not added yet: ${r.missing.join(", ")}`,
    r.emi && `EMI about ${formatRupees(r.emi.monthly)} for a loan of ${formatRupees(r.loan)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form ref={form} onSubmit={(e) => e.preventDefault()} aria-label="Full cost and EMI" className={`needs-js grid gap-x-14 gap-y-12 lg:grid-cols-[7fr_5fr] xl:gap-x-20 ${phone("max-md:grid-cols-[minmax(0,1fr)] max-md:gap-y-3")}`}>
      {/* In the short version the two columns dissolve on phones, so the total can stand right under the price */}
      <div className={`grid content-start gap-9 ${phone("max-md:contents")}`}>
        <fieldset className={`grid min-w-0 gap-5 sm:grid-cols-2 ${phone("max-md:order-1 max-md:mb-2 max-md:gap-4")}`}>
          <legend className="sr-only">Price</legend>
          <Row id={id("home")} label="Home">
            <select id={id("home")} data-cost="home" className="field" value={home} onChange={(e) => choose(e.target.value)}>
              <option value="">My own price</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </Row>
          {money("price", "Price", r.price >= 100_000 ? formatPrice(r.price) : "Enter ₹1 lakh or more")}
          {chosen && (
            <p className={`text-base leading-snug text-soft sm:col-span-2 ${phone("max-sm:-mt-3.5")}`} data-testid="cost-note">
              Starting price. {chosen.project.priceNote}. {chosen.project.taxNote}
            </p>
          )}
        </fieldset>
        <div className={phone("max-md:order-3")}>
          {opener("charges", r.extras.length > 0)}
          <fieldset id={id("charges")} className={`min-w-0 border-t border-line pt-6 ${phone("max-md:border-t-0 max-md:pt-4 max-md:pb-3")} ${closed("charges")}`}>
            <legend className={`float-left mb-4 w-full font-display text-2xl leading-tight ${phone("max-md:sr-only")}`}>Taxes and charges</legend>
            <p className="clear-both text-base leading-snug text-soft">We do not guess rates. Ask for the cost sheet, then enter what applies to you.</p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {extra("gst", "GST")}
              {extra("stamp", "Stamp duty")}
              {extra("registration", "Registration")}
              {money("parking", "Parking")}
              {money("other", "Other charges")}
            </div>
            {short && <p className="num mt-5 font-semibold md:hidden">Total now {formatRupees(r.total)}</p>}
          </fieldset>
        </div>
        <div className={phone("max-md:order-4")}>
          {opener("loan", Boolean(r.emi))}
          <fieldset id={id("loan")} className={`min-w-0 border-t border-line pt-6 ${phone("max-md:border-t-0 max-md:pt-4 max-md:pb-3")} ${closed("loan")}`}>
            <legend className={`float-left mb-4 w-full font-display text-2xl leading-tight ${phone("max-md:sr-only")}`}>Loan</legend>
            <div className="clear-both grid gap-5 sm:grid-cols-[1.3fr_1fr_0.7fr]">
              {money("own", "Your own money")}
              <Row id={id("rate")} label="Interest, % a year">
                <input id={id("rate")} data-cost="rate" className="field num" inputMode="decimal" autoComplete="off" placeholder="Bank's rate" value={c.rate} onChange={(e) => set({ rate: decimal(e.target.value) })} />
              </Row>
              <Row id={id("years")} label="Years">
                <input id={id("years")} data-cost="years" className="field num" inputMode="numeric" autoComplete="off" value={c.years} onChange={(e) => set({ years: digits(e.target.value).slice(0, 2) })} />
              </Row>
            </div>
          </fieldset>
        </div>
      </div>

      <div className={`num self-start border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-28 ${phone("max-md:contents")}`}>
        <div aria-live="polite" className={phone("max-md:order-2 max-md:mb-2 max-md:border max-md:border-line max-md:bg-white max-md:p-5")}>
          <p className="font-medium">Total cost so far</p>
          <p data-testid="cost-total" className="mt-1 text-4xl leading-tight font-semibold text-banyan sm:text-5xl">
            {r.price ? formatRupees(r.total) : "–"}
          </p>
          <dl className={`mt-5 ${r.extras.length ? "" : phone("max-md:hidden")}`}>
            {[{ label: "Price", amount: r.price }, ...r.extras].map((e) => (
              <div key={e.label} className="flex flex-wrap justify-between gap-x-4 border-t border-line py-2.5">
                <dt>{e.label}</dt>
                <dd className="font-semibold">{formatRupees(e.amount)}</dd>
              </div>
            ))}
          </dl>
          {r.missing.length > 0 && (
            <p data-testid="cost-missing" className={`border-t border-line pt-3 text-base leading-snug text-soft ${r.extras.length ? "" : phone("max-md:mt-3 max-md:border-t-0 max-md:pt-0")}`}>
              Not added yet: {r.missing.join(", ")}.
            </p>
          )}
          {short && <p className="mt-3 font-semibold md:hidden">Estimate only.</p>}
        </div>
        <div className={phone("max-md:order-5")}>
          <div aria-live="polite" className={`mt-6 border-t-2 border-banyan pt-5 ${phone("max-md:mt-0 max-md:mb-3 max-md:border max-md:border-line max-md:bg-white max-md:p-5")} ${closed("loan")}`}>
            <p className="font-medium">Monthly EMI</p>
            <p data-testid="emi-monthly" className="mt-1 text-3xl leading-tight font-semibold text-banyan">
              {r.emi ? formatRupees(r.emi.monthly) : "–"}
            </p>
            {r.emi ? (
              <p className="mt-2 text-base leading-snug text-soft">
                On a loan of {formatRupees(r.loan)} over {c.years} years. Total interest {formatRupees(r.emi.interest)}.
              </p>
            ) : (
              <p className="mt-2 text-base leading-snug text-soft">
                {r.price > 0 && r.loan === 0 ? "Your own money covers the total, so there is no loan." : "Enter the interest rate your bank offers, and 1 to 40 years."}
              </p>
            )}
          </div>
          <p className={`mt-5 font-semibold ${phone("max-md:hidden")}`}>Estimate only.</p>
          <button
            type="button"
            className={`btn btn-line mt-4 w-full ${phone("max-md:mt-0")}`}
            disabled={!r.price}
            onClick={() => {
              track("whatsapp_click", { place: "cost_planner", project: chosen?.project.name });
              window.open(whatsappUrl(message), "_blank", "noopener");
            }}
          >
            Check this with Monotosh
          </button>
        </div>
      </div>
    </form>
  );
}
