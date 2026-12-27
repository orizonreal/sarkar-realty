"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import type { ProjectCard } from "@/lib/cards";
import { BANDS } from "@/lib/budget";
import { applyFilters, filterQuery, parseFilters, type Filters } from "@/lib/filters";
import { plural } from "@/lib/format";
import { homeChoices } from "@/lib/needs";
import { ProjectList } from "@/components/ProjectList";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { CloseIcon, FilterIcon } from "@/components/icons";

type Area = { id: string; name: string; places: string };
const EMPTY: Filters = { area: "", homes: "", budget: "" };

function Choice({ legend, name, value, options, onPick }: {
  legend: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  onPick: (value: string) => void;
}) {
  return (
    // Not a fieldset: WebKit keeps a legend above the choices instead of beside them.
    <div role="radiogroup" aria-labelledby={`${name}-label`} className="md:flex md:items-baseline md:gap-3">
      <p id={`${name}-label`} className="mb-2 font-medium md:mb-0 md:w-16">
        {legend}
      </p>
      <div className="flex flex-wrap gap-2">
        {[{ value: "", label: "Any" }, ...options].map((o) => (
          <label key={o.value} className="chip num relative inline-flex items-center">
            <input
              type="radio"
              name={name}
              value={o.value}
              className="absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none"
              checked={value === o.value}
              onChange={() => onPick(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

/** Tells the list when the address changes. Draws nothing, so the page itself can stay ready-made. */
function AddressReader({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useLayoutEffect(() => onChange(query), [query, onChange]);
  return null;
}

export function ProjectFinder({ projects, areas }: { projects: ProjectCard[]; areas: Area[] }) {
  const [query, setQuery] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const read = (q: string) => parseFilters(new URLSearchParams(q), areas.map((a) => a.id));
  const filters = read(query);
  const shown = applyFilters(projects, filters);
  const active = [filters.area, filters.homes, filters.budget].filter(Boolean).length;

  const set = (change: Partial<Filters>) => {
    const others = new URLSearchParams(window.location.search);
    for (const key of ["area", "homes", "budget"]) others.delete(key);
    const own = filterQuery({ ...read(window.location.search), ...change });
    const rest = others.toString();
    const next = `${own}${rest ? `${own ? "&" : "?"}${rest}` : ""}`;
    window.history.replaceState(null, "", `/projects${next}`);
    setQuery(next);
  };

  // A filter picked before the scripts had loaded still counts. It is read at once, but applied
  // a moment later: the router only starts to follow address changes after this effect.
  const applyEarly = useEffectEvent((change: Partial<Filters>) => set(change));
  useEffect(() => {
    const picked = (key: string) => bar.current?.querySelector<HTMLInputElement>(`input[name="bar-${key}"]:checked`)?.value;
    const early = Object.entries({ area: picked("area"), homes: picked("homes"), budget: picked("budget") }).filter(([, v]) => v);
    if (!early.length) return;
    const later = setTimeout(() => applyEarly(Object.fromEntries(early)));
    return () => clearTimeout(later);
  }, []);

  const fields = (prefix: string) => (
    <>
      <Choice legend="Area" name={`${prefix}-area`} value={filters.area} options={areas.map((a) => ({ value: a.id, label: a.name }))} onPick={(v) => set({ area: v as Filters["area"] })} />
      <Choice legend="Homes" name={`${prefix}-homes`} value={filters.homes} options={homeChoices} onPick={(v) => set({ homes: v as Filters["homes"] })} />
      <Choice
        legend="Budget"
        name={`${prefix}-budget`}
        value={filters.budget}
        options={BANDS.map((b) => ({ value: b.id, label: b.label }))}
        onPick={(v) => set({ budget: v })}
      />
    </>
  );

  return (
    <>
      <Suspense>
        <AddressReader onChange={setQuery} />
      </Suspense>
      <div className="mb-8 flex items-center justify-between gap-4 md:hidden" data-filters-phone>
        <button type="button" className="btn btn-line" onClick={() => sheet.current?.showModal()}>
          <FilterIcon /> {active ? `Filters (${active})` : "Filters"}
        </button>
        <p>{plural(shown.length, "project")}</p>
      </div>
      <div className="mb-6 hidden gap-x-10 gap-y-3 md:flex md:flex-wrap" data-filters ref={bar}>
        {fields("bar")}
        {/* On its own line, so the list below stays where it is when "Clear filters" appears */}
        <div className="flex min-h-11 w-full items-center gap-5">
          <p role="status">
            {active ? `${plural(shown.length, "project matches", "projects match")} your filters` : `${plural(projects.length, "project")}, lowest price first`}
          </p>
          {active > 0 && (
            <button type="button" className="link link-row" onClick={() => set(EMPTY)}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      <dialog
        ref={sheet}
        aria-labelledby="filter-title"
        className="sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none bg-white p-0"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="wrap flex items-center justify-between border-b border-line py-1.5">
            <h2 id="filter-title" className="text-2xl">
              Filters
            </h2>
            <button type="button" aria-label="Close filters" className="-mr-3 flex size-12 items-center justify-center text-banyan" onClick={() => sheet.current?.close()}>
              <CloseIcon />
            </button>
          </div>
          <div className="wrap grid min-h-0 gap-6 overflow-y-auto overscroll-contain py-5">{fields("sheet")}</div>
          <div className="wrap flex gap-3 border-t border-line pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <button type="button" className="btn btn-line" onClick={() => set(EMPTY)} disabled={!active}>
              Clear
            </button>
            <button type="button" className="btn btn-solid flex-1" onClick={() => sheet.current?.close()}>
              {shown.length ? `Show ${plural(shown.length, "project")}` : "No projects match"}
            </button>
          </div>
        </div>
      </dialog>

      {shown.length ? (
        <ProjectList items={shown} />
      ) : (
        <div className="border-t border-line py-10">
          <h2 className="h3">No project matches all of these</h2>
          <p className="mt-3 max-w-xl">Try another budget or area, or ask Sara, our automated assistant.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-solid" onClick={() => set(EMPTY)}>
              Clear filters
            </button>
            <button type="button" className="btn btn-line" data-open="ask" data-topic="find">
              Not sure? Ask Sara
            </button>
            <WhatsAppLink place="filters_empty">WhatsApp</WhatsAppLink>
          </div>
        </div>
      )}
    </>
  );
}
