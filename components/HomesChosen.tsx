"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ProjectCard } from "@/lib/cards";
import { budgetAt, inRange, matching, STEPS, type Band } from "@/lib/budget";
import { formatPrice, plural } from "@/lib/format";
import { messages } from "@/lib/whatsapp";
import { BudgetLine, stepOf } from "@/components/BudgetLine";
import { HomeCard } from "@/components/HomeCard";
import { WhatsAppLink } from "@/components/WhatsAppLink";

/** Large screens: how the homes after the first one share the width. */
const rows: Record<number, string[]> = {
  2: ["lg:col-span-6", "lg:col-span-6"],
  3: ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
  4: ["lg:col-span-6", "lg:col-span-6", "lg:col-span-6", "lg:col-span-6"],
  5: ["lg:col-span-6", "lg:col-span-6", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
};

/** Every project in one section: one large feature, the rest below, and the budget line that filters them. */
export function HomesChosen({ projects }: { projects: ProjectCard[] }) {
  const [{ step, band }, setChoice] = useState<{ step: number; band: Band | null }>({ step: STEPS, band: null });
  const strip = useRef<HTMLUListElement>(null);
  const budget = budgetAt(step);
  const all = !band && step === STEPS;
  const shown = useMemo(() => (all ? projects : band ? inRange(projects, band) : matching(projects, budget)), [projects, all, band, budget]);
  const [feature, ...others] = shown;
  const lowest = Math.min(...projects.map((p) => p.price));
  const chosen = all ? "Any budget" : band ? band.label : `Up to ${formatPrice(budget)}`;

  useEffect(() => {
    strip.current?.scrollTo({ left: 0 });
  }, [shown]);

  return (
    <section id="homes" className="section" aria-labelledby="homes-title">
      <div className="wrap">
        <div className="grid gap-x-16 gap-y-6 md:gap-y-8 lg:grid-cols-12 lg:items-end" data-rise>
          <div className="lg:col-span-5">
            <h2 id="homes-title" className="h2">
              Selected homes
            </h2>
            <p role="status" className="lead mt-4 text-soft">
              {all
                ? `Move the marker to your budget, or look at all ${projects.length === 6 ? "six" : projects.length}.`
                : shown.length
                  ? `${plural(shown.length, "project starts", "projects start")} ${band ? band.phrase : `at or below ${formatPrice(budget)}`}. ${shown.length > 1 ? (band ? "Lowest price first." : "Closest to your budget first.") : ""}`
                  : `No project starts ${band ? band.phrase : `at or below ${formatPrice(budget)}`}.`}
            </p>
          </div>
          <div className="lg:col-span-7">
            <BudgetLine
              projects={projects}
              step={step}
              budget={budget}
              band={band}
              count={shown.length}
              chosen={chosen}
              onStep={(next) => setChoice({ step: next, band: null })}
              onBand={(next) => setChoice(next ? { step: stepOf(next), band: next } : { step: STEPS, band: null })}
            />
          </div>
        </div>

        {feature ? (
          <div className="mt-9 md:mt-12 lg:mt-16" data-homes>
            <div className="max-lg:-mx-5 max-lg:[&_article>div:last-child]:px-5 md:max-lg:-mx-8 md:max-lg:[&_article>div:last-child]:px-8">
              <HomeCard
                key={feature.slug}
                home={feature}
                large
                beside="right"
                shape="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[3/2]"
                sizes="(min-width: 1344px) 850px, (min-width: 1024px) 66vw, 100vw"
              />
            </div>
            {others.length === 1 ? (
              <div className="mt-14 lg:mt-20">
                <HomeCard home={others[0]} beside="left" large sizes="(min-width: 1344px) 850px, (min-width: 1024px) 66vw, 100vw" shape="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[3/2]" />
              </div>
            ) : (
              others.length > 1 && (
                <ul
                  ref={strip}
                  aria-label="More homes"
                  className="swipe -mx-5 mt-9 gap-5 scroll-px-5 px-5 md:-mx-8 md:mt-14 md:scroll-px-8 md:gap-7 md:px-8 lg:mx-0 lg:mt-20 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20 lg:overflow-visible lg:px-0"
                >
                  {others.map((p, i) => {
                    const span = rows[others.length]?.[i] ?? "lg:col-span-4";
                    const wide = span.endsWith("6");
                    return (
                      <li key={p.slug} className={`w-[82vw] max-w-[420px] lg:w-auto lg:max-w-none ${span}`}>
                        <HomeCard home={p} shape={`aspect-[4/3] ${wide ? "lg:aspect-[3/2]" : "lg:aspect-[4/3]"}`} sizes={wide ? "(min-width: 1344px) 624px, (min-width: 1024px) 48vw, 420px" : "(min-width: 1344px) 405px, (min-width: 1024px) 31vw, 420px"} />
                      </li>
                    );
                  })}
                </ul>
              )
            )}
          </div>
        ) : (
          <div className="mt-10 max-w-xl border-t border-line pt-7">
            {budget < lowest && !band && <p>The lowest starting price we show is {formatPrice(lowest)}.</p>}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className="btn btn-solid" data-open="ask" data-topic="find">
                Not sure? Ask Sara
              </button>
              <WhatsAppLink message={messages.budget(band ? band.phrase : formatPrice(budget))} place="budget_empty">
                WhatsApp Monotosh
              </WhatsAppLink>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-x-10 border-t border-line pt-3 md:mt-12 md:gap-y-1 md:pt-5 lg:mt-20">
          <Link href="/projects" className="link link-row">
            Filter by area and size
          </Link>
          <Link href="/compare?homes=dtc-good-earth,srijan-spacia" className="link link-row">
            Compare the two Madhyamgram projects
          </Link>
        </div>
      </div>
    </section>
  );
}
