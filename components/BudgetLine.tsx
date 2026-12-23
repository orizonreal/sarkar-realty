"use client";

import Link from "next/link";
import { createContext, use, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { ProjectCard } from "@/lib/projects";
import { budgetAt, DEFAULT_LAKH, inRange, matching, positionOf, RANGES, stepFor, STEPS, type Range } from "@/lib/budget";
import { formatPrice, plural } from "@/lib/format";
import { messages } from "@/lib/whatsapp";
import { useEarlyInput } from "@/lib/useEarlyInput";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { ArrowIcon } from "@/components/icons";

interface BudgetState {
  projects: ProjectCard[];
  step: number;
  budget: number;
  /** Set by the quick buttons. Moving the line goes back to "up to this budget". */
  range: Range | null;
  matches: ProjectCard[];
  setStep: (step: number) => void;
  setRange: (range: Range | null) => void;
}
const BudgetContext = createContext<BudgetState | null>(null);
function useBudget() {
  const value = use(BudgetContext);
  if (!value) throw new Error("useBudget needs a BudgetProvider");
  return value;
}

export function BudgetProvider({ projects, children }: { projects: ProjectCard[]; children: ReactNode }) {
  const [{ step, range }, setChoice] = useState<{ step: number; range: Range | null }>(() => ({ step: stepFor(DEFAULT_LAKH), range: null }));
  const budget = budgetAt(step);
  const matches = useMemo(() => (range ? inRange(projects, range) : matching(projects, budget)), [projects, budget, range]);
  const setStep = (next: number) => setChoice({ step: next, range: null });
  const setRange = (next: Range | null) => setChoice((now) => ({ step: next ? stepFor(next.lakh) : now.step, range: next }));
  return <BudgetContext value={{ projects, step, budget, range, matches, setStep, setRange }}>{children}</BudgetContext>;
}

/** Raise a marker above the ones to its right when they would collide. */
function levels(xs: number[], reach: (i: number) => number) {
  const out = xs.map(() => 0);
  for (let i = xs.length - 2; i >= 0; i--) {
    for (let j = i + 1; j < xs.length; j++) {
      if (xs[j] < xs[i] + reach(i)) out[i] = Math.max(out[i], out[j] + 1);
    }
  }
  return out;
}

/** Centre of a marker, allowing for the 48px handle. */
const at = (t: number) => `calc(24px + (100% - 48px) * ${t.toFixed(4)})`;

export function BudgetLine() {
  const { projects, step, budget, range, matches, setStep, setRange } = useBudget();
  const slider = useRef<HTMLInputElement>(null);
  useEarlyInput(slider, (v) => setStep(Number(v)));
  const markers = useMemo(() => {
    const sorted = [...projects].sort((a, b) => a.price - b.price);
    const t = sorted.map((p) => positionOf(p.price));
    // Worked out at the narrowest widths where each version appears: 224px and 495px of track.
    const small = levels(t.map((v) => v * 224), () => 12);
    const large = levels(t.map((v) => v * 495), (i) => (t[i] > 0.75 ? 0 : sorted[i].shortName.length * 7.7 + 12));
    return sorted.map((p, i) => ({ ...p, t: t[i], small: small[i], large: large[i] }));
  }, [projects]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 100, PageDown: -100 }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    setStep(Math.min(STEPS, Math.max(0, step + by)));
  };

  const t = step / STEPS;
  const start = range ? positionOf(range.from * 100_000) : 0;
  const count = plural(matches.length, "project");
  const chosen = range ? range.label : formatPrice(budget);

  return (
    <div className="budget-tool" role="group" aria-label="Find projects by budget">
      <div className="flex items-center justify-between gap-4 sm:justify-start">
        <label htmlFor="budget" className="font-semibold">
          Your budget
        </label>
        <output
          htmlFor="budget"
          className="num rounded bg-lime px-2.5 pt-1 pb-0.5 text-2xl leading-tight font-semibold text-ink"
          data-testid="budget-value"
        >
          {chosen}
        </output>
      </div>

      <div className="relative h-[68px] sm:h-[128px]">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12">
          <div className="absolute inset-x-6 top-[22px] h-1 rounded bg-[#b4cabd]" />
          <div className="absolute top-[22px] h-1 rounded bg-banyan" style={{ left: at(start), width: `calc((100% - 48px) * ${t - start})` }} />
          {markers.map((m) => {
            const inReach = range ? range.fits(m.price) : m.price <= budget;
            const right = m.t > 0.75;
            return (
              <div key={m.slug} className="absolute top-6" style={{ left: at(m.t) }} data-marker={m.slug}>
                {/* phones: a dot, lifted on a short stem when two would touch */}
                <span className="absolute bottom-0 left-0 w-0.5 -translate-x-1/2 bg-leaf sm:hidden" style={{ height: m.small * 17 }} />
                {/* larger screens: a stem up to the name */}
                <span
                  className={`absolute bottom-0 left-0 hidden w-px sm:block ${inReach ? "bg-banyan" : "bg-field"}`}
                  style={{ height: 32 + m.large * 25 }}
                />
                <span
                  data-dot
                  className={`absolute size-2.5 -translate-1/2 rounded-full border-2 sm:hidden ${inReach ? "border-banyan bg-banyan" : "border-field bg-white"}`}
                  style={{ top: -m.small * 17 }}
                />
                <span
                  className={`absolute top-0 hidden size-3 -translate-1/2 rounded-full border-2 sm:block ${inReach ? "border-banyan bg-banyan" : "border-field bg-white"}`}
                />
                <span
                  data-name
                  className={`absolute hidden text-base leading-none whitespace-nowrap sm:block ${right ? "right-0 pr-2" : "left-0 pl-2"} ${inReach ? "font-semibold text-banyan" : "text-soft"}`}
                  style={{ bottom: 19 + m.large * 25 }}
                >
                  {m.shortName}
                </span>
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-12">
          <input
            id="budget"
            ref={slider}
            type="range"
            min={0}
            max={STEPS}
            step={1}
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            onKeyDown={onKeyDown}
            aria-valuetext={`${chosen}, ${count}`}
            className="budget-range"
          />
        </div>
      </div>
      <div aria-hidden="true" className="num -mt-1.5 flex justify-between px-1 text-base leading-tight text-soft">
        <span>₹40 L</span>
        <span>₹2.5 Cr</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick budget choices">
        {RANGES.map((q) => (
          <button
            key={q.label}
            type="button"
            className="chip num flex-auto px-2 text-[0.95rem] whitespace-nowrap sm:flex-none sm:px-3.5 sm:text-base"
            aria-pressed={range === q}
            onClick={() => setRange(range === q ? null : q)}
          >
            {q.label}
          </button>
        ))}
      </div>
      <a href="#matches" className="link link-row mt-1">
        {matches.length === 0 ? "Nothing at this price yet" : range ? `See ${count} in this range` : `See ${count} up to ${formatPrice(budget)}`}
      </a>
    </div>
  );
}

export function BudgetMatches() {
  const { projects, budget, range, matches } = useBudget();
  const list = useRef<HTMLUListElement>(null);
  const outside = projects.filter((p) => !matches.includes(p)).sort((a, b) => a.price - b.price);
  const count = matches.length;
  const phrase = range ? range.phrase : `at or below ${formatPrice(budget)}`;
  // Large screens: one wide row, two equal cards, or one large card with the rest listed beside it.
  const layout = count === 1 ? "one" : count === 2 ? "two" : "many";

  useEffect(() => {
    list.current?.scrollTo({ left: 0 });
  }, [matches]);

  return (
    <section id="matches" className="pt-14 pb-4 md:pt-20" aria-labelledby="matches-title">
      <div className="wrap">
        <div className="budget-tool" role="status">
          <h2 id="matches-title" className="h2">
            {count ? plural(count, "project starts", "projects start") : "No project starts"} {phrase}
          </h2>
        </div>
        {count === 0 ? (
          <div className="mt-5 max-w-xl">
            {!range && (
              <p>
                The lowest starting price we show is {formatPrice(outside[0].price)} at {outside[0].name}.
              </p>
            )}
            <WhatsAppLink message={messages.budget(range ? phrase : formatPrice(budget))} place="budget_empty" className="btn btn-solid mt-5">
              Ask Monotosh on WhatsApp
            </WhatsAppLink>
          </div>
        ) : (
          <p className="budget-tool mt-3 max-w-2xl text-soft">
            {count > 1 && (range ? "Lowest starting price first. " : "Closest to your budget first. ")}
            Prices are not like for like, so read the note under each one.
          </p>
        )}
        <ul
          ref={list}
          data-matches={layout}
          className={`swipe -mx-5 mt-7 gap-4 scroll-px-5 px-5 pb-2 md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:gap-y-0 lg:overflow-visible lg:px-0 ${
            { one: "", two: "lg:grid-cols-2 lg:gap-x-8", many: "lg:grid-cols-[7fr_5fr] lg:grid-rows-[repeat(5,auto)_1fr] lg:gap-x-10" }[layout]
          } ${count ? "" : "hidden"}`}
        >
          {[...matches, ...outside].map((p, i) => {
            const row = layout === "many" && i > 0;
            return (
              <li
                key={p.slug}
                data-off={i >= count || undefined}
                className={`lg:w-auto lg:max-w-none ${layout === "one" ? "w-full" : "w-[84vw] max-w-[440px]"} ${
                  row ? "lg:border-t lg:border-line lg:py-5 lg:last:pb-0 lg:[&:nth-child(2)]:border-0 lg:[&:nth-child(2)]:pt-0" : layout === "many" ? "lg:row-span-full" : ""
                }`}
              >
                <article
                  className={`group relative ${
                    row ? "lg:grid lg:grid-cols-[230px_1fr] lg:gap-6" : layout === "one" ? "lg:grid lg:grid-cols-[8fr_4fr] lg:items-end lg:gap-8" : layout === "many" ? "lg:sticky lg:top-24" : ""
                  }`}
                >
                  <ProjectPhoto
                    name={p.name}
                    photo={p.photo}
                    sizes={row ? "(min-width: 1024px) 230px, 84vw" : layout === "one" ? "(min-width: 1024px) 840px, 100vw" : "(min-width: 1024px) 730px, 84vw"}
                    className={`aspect-[4/3] ${layout === "one" ? "lg:aspect-[16/9]" : layout === "two" ? "lg:aspect-[3/2]" : ""}`}
                  />
                  <div className={`mt-3 ${row ? "lg:mt-0" : ""}`}>
                    <h3 className={`text-2xl ${row ? "" : "lg:text-4xl"}`}>
                      <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
                        {p.name}
                      </Link>
                    </h3>
                    <p className="mt-1 leading-snug text-soft">
                      {p.locality}. {p.homes}
                    </p>
                    <p className={`num mt-1.5 leading-tight font-semibold ${row ? "text-xl" : "text-2xl lg:text-3xl"}`}>{p.priceText}</p>
                    <p className="mt-0.5 text-base leading-snug text-soft">{p.priceNote}</p>
                    <span aria-hidden="true" className="mt-2 inline-flex items-center gap-2 font-medium text-banyan group-hover:underline">
                      View project <ArrowIcon width={18} height={18} />
                    </span>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
