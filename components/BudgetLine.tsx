"use client";

import { useMemo, useRef, type KeyboardEvent } from "react";
import type { ProjectCard } from "@/lib/cards";
import { inBand, isTop, positionOf, QUICK_BANDS, STEPS, type Band } from "@/lib/budget";
import { plural } from "@/lib/format";
import { useEarlyInput } from "@/lib/useEarlyInput";

/** Raise a marker above the ones to its right when they would collide. A name takes `reach` to the right, or `back` to the left. */
function levels(xs: number[], reach: (i: number) => number, back: (i: number) => number = () => 0) {
  const out = xs.map(() => 0);
  for (let i = xs.length - 2; i >= 0; i--) {
    for (let j = i + 1; j < xs.length; j++) {
      if (xs[j] - back(j) < xs[i] + reach(i)) out[i] = Math.max(out[i], out[j] + 1);
    }
  }
  return out;
}

/** Centre of a marker, allowing for the 48px handle. */
const at = (t: number) => `calc(24px + (100% - 48px) * ${t.toFixed(4)})`;

export interface BudgetLineProps {
  projects: ProjectCard[];
  step: number;
  budget: number;
  /** Set by the quick buttons. Moving the line goes back to "up to this budget". */
  band: Band | null;
  count: number;
  /** What is chosen, in words. */
  chosen: string;
  onStep: (step: number) => void;
  onBand: (band: Band | null) => void;
}

export function BudgetLine({ projects, step, budget, band, count, chosen, onStep, onBand }: BudgetLineProps) {
  const slider = useRef<HTMLInputElement>(null);
  useEarlyInput(slider, (v) => onStep(Number(v)));
  const markers = useMemo(() => {
    const sorted = [...projects].sort((a, b) => a.price - b.price);
    const t = sorted.map((p) => positionOf(p.price));
    // Worked out at the narrowest widths where each version appears: 224px and 470px of track.
    const name = (i: number) => sorted[i].shortName.length * 7.7 + 12;
    const small = levels(t.map((v) => v * 224), () => 12);
    const large = levels(t.map((v) => v * 470), (i) => (t[i] > 0.75 ? 0 : name(i)), (i) => (t[i] > 0.75 ? name(i) : 0));
    return sorted.map((p, i) => ({ ...p, t: t[i], small: small[i], large: large[i] }));
  }, [projects]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 100, PageDown: -100 }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    onStep(Math.min(STEPS, Math.max(0, step + by)));
  };

  const t = step / STEPS;
  const start = band?.from ? positionOf(band.from) : 0;

  return (
    <div className="budget-tool" role="group" aria-label="Filter these homes by budget">
      <div className="flex items-center justify-between gap-4 sm:justify-start">
        <label htmlFor="budget" className="font-medium">
          Your budget
        </label>
        <output
          htmlFor="budget"
          className="num border-b-[3px] border-lime px-0.5 text-2xl leading-tight font-semibold text-ink"
          data-testid="budget-value"
        >
          {chosen}
        </output>
      </div>

      <div className="relative h-[68px] sm:h-[128px]">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12">
          <div className="absolute inset-x-6 top-[23px] h-0.5 bg-line" />
          <div className="absolute top-[23px] h-0.5 bg-banyan" style={{ left: at(start), width: `calc((100% - 48px) * ${t - start})` }} />
          {markers.map((m) => {
            const inReach = band ? inBand(m.price, band) : m.price <= budget;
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
            onChange={(e) => onStep(Number(e.target.value))}
            onKeyDown={onKeyDown}
            aria-valuetext={`${chosen}, ${plural(count, "project")}`}
            className="budget-range"
          />
        </div>
      </div>
      <div aria-hidden="true" className="num -mt-1.5 flex justify-between px-1 text-base leading-tight text-soft">
        <span>₹40 L</span>
        <span>₹2.5 Cr</span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick budget choices">
        {QUICK_BANDS.map((q) => (
          <button
            key={q.id}
            type="button"
            className="chip num flex-auto px-2 text-[0.95rem] whitespace-nowrap sm:flex-none sm:px-4 sm:text-base"
            aria-pressed={band === q}
            onClick={() => onBand(band === q ? null : q)}
          >
            {q.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Where the handle goes when a band is chosen. */
export const stepOf = (band: Band) => (isTop(band.to) ? STEPS : Math.round(positionOf(band.to) * STEPS));
