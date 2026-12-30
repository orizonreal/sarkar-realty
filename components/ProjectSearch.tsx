"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { areas } from "@/content/areas";
import { BANDS } from "@/lib/budget";
import type { ProjectCard } from "@/lib/cards";
import { applyFilters, countFilters, filterQuery, kinds, noFilters, parseFilters, sizes, type Filters, type Group, type Sort } from "@/lib/filters";
import { plural } from "@/lib/format";
import { recent } from "@/lib/recent";
import { Art } from "@/components/Art";
import { EnquireButton } from "@/components/EnquireButton";
import { HomeRow } from "@/components/HomeRow";
import { ProjectPhoto } from "@/components/ProjectPhoto";
import { CheckIcon, CloseIcon, FilterIcon, PlusIcon } from "@/components/icons";

const MAX_COMPARE = 3;
const sorts: { value: Sort; label: string }[] = [
  { value: "", label: "Recommended" },
  { value: "low", label: "Price, low to high" },
  { value: "high", label: "Price, high to low" },
];
type Choices = { key: Group; title: string; options: { value: string; label: string }[] }[];

/** Tells the list when the address changes. Draws nothing, so the page itself can stay ready-made. */
function AddressReader({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();
  useLayoutEffect(() => onChange(query), [query, onChange]);
  return null;
}

/** Project pages this visitor opened. Nothing is drawn until there is one. */
function Recent({ homes }: { homes: ProjectCard[] }) {
  const seen = recent
    .use()
    .flatMap((slug) => homes.filter((h) => h.slug === slug))
    .slice(0, 3);
  if (!seen.length) return null;
  return (
    <section aria-labelledby="recent-title" className="mt-10" data-recent>
      <h2 id="recent-title" className="h3 mb-4">
        Recently viewed
      </h2>
      <ul className="recent">
        {seen.map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`}>
              <ProjectPhoto name={p.name} photo={p.photo && { ...p.photo, impression: false, alt: "" }} sizes="104px" className="recent-pic" />
              <span className="min-w-0">
                <b>{p.name}</b>
                <small>{p.locality}</small>
                <small className="num">{p.priceText}</small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The Projects page: filters, sorting, the list and the homes picked to compare. The address keeps every choice. */
export function ProjectSearch({ homes }: { homes: ProjectCard[] }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const panel = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const sorting = useRef<HTMLSelectElement>(null);
  const filters = parseFilters(new URLSearchParams(query));
  const shown = applyFilters(homes, filters);
  const active = countFilters(filters);

  // Only years that a project really has
  const years = [...new Set(homes.flatMap((h) => (h.completion ? [h.completion.year] : [])))].sort();
  const groups: Choices = [
    { key: "budget", title: "Budget", options: BANDS.map((b) => ({ value: b.id, label: b.label })) },
    { key: "homes", title: "Bedrooms", options: sizes },
    { key: "area", title: "Area", options: areas.map((a) => ({ value: a.id, label: a.name })) },
    { key: "type", title: "Type of home", options: kinds },
    { key: "completion", title: "RERA completion", options: years.map((y) => ({ value: String(y), label: `By ${y}` })) },
  ];
  const applied = [
    filters.q && `“${filters.q}”`,
    ...groups.flatMap((g) => g.options.filter((o) => (filters[g.key] as string[]).includes(o.value)).map((o) => o.label)),
    filters.max && `Up to ₹${filters.max >= 100 ? `${filters.max / 100} crore` : `${filters.max} lakh`}`,
  ].filter(Boolean) as string[];

  const set = (change: Partial<Filters>) => {
    const others = new URLSearchParams(window.location.search);
    const now = parseFilters(others);
    for (const key of Object.keys(noFilters)) others.delete(key);
    const own = filterQuery({ ...now, ...change });
    const rest = others.toString();
    const next = `${own}${rest ? `${own ? "&" : "?"}${rest}` : ""}`;
    window.history.replaceState(null, "", `/projects${next}`);
    setQuery(next);
  };
  const toggle = (key: Group, value: string) => {
    const now = filters[key] as string[];
    set({ [key]: now.includes(value) ? now.filter((v) => v !== value) : [...now, value] });
  };
  const clear = () => set({ ...noFilters, sort: filters.sort });

  // A choice made before the scripts had loaded still counts. It is read at once, but applied a moment later:
  // the router only starts to follow address changes after this effect.
  const applyEarly = useEffectEvent((change: Partial<Filters>) => set(change));
  useEffect(() => {
    const early: Record<string, unknown> = {};
    for (const box of panel.current?.querySelectorAll<HTMLInputElement>("input:checked") ?? []) early[box.name] = [...((early[box.name] as string[]) ?? []), box.value];
    if (sorting.current?.value) early.sort = sorting.current.value;
    if (!Object.keys(early).length) return;
    const later = setTimeout(() => applyEarly(early));
    return () => clearTimeout(later);
  }, []);

  const fields = (place: string) =>
    groups.map((g) => (
      <div key={g.key} role="group" aria-labelledby={`${place}-${g.key}`} className="filter-group">
        <p id={`${place}-${g.key}`}>{g.title}</p>
        {g.options.map((o) => (
          <label key={o.value} className="pill num">
            <input type="checkbox" name={g.key} value={o.value} checked={(filters[g.key] as string[]).includes(o.value)} onChange={() => toggle(g.key, o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    ));

  const compared = picked.filter((slug) => homes.some((h) => h.slug === slug));
  const pick = (slug: string) => setPicked((now) => (now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug].slice(0, MAX_COMPARE)));
  const comparer = (p: ProjectCard) => {
    const on = compared.includes(p.slug);
    return (
      <button type="button" aria-pressed={on} disabled={!on && compared.length === MAX_COMPARE} onClick={() => pick(p.slug)} className="compare-pick tap" data-compare-pick>
        {on ? <CheckIcon width={18} height={18} /> : <PlusIcon width={18} height={18} />} Compare<span className="sr-only"> {p.name}</span>
      </button>
    );
  };

  return (
    <>
      <Suspense>
        <AddressReader onChange={setQuery} />
      </Suspense>
      <div className="list-page">
        <aside ref={panel} aria-labelledby="filters-title" className="filters needs-js" data-filters>
          <div className="flex items-center justify-between">
            <h2 id="filters-title" className="h3">
              Filters
            </h2>
            <button type="button" className="more disabled:opacity-50" onClick={clear} disabled={!active}>
              Clear all
            </button>
          </div>
          {fields("panel")}
        </aside>

        <div className="min-w-0">
          <div className="list-head">
            <div>
              <h1 className="h1">Homes in Kolkata and Pune</h1>
              <p className="text-soft">
                <span role="status">{plural(shown.length, "home")}</span>
                {applied.length > 0 && <b className="num font-semibold text-ink"> {applied.join(", ")}</b>}
              </p>
            </div>
            <button type="button" className="btn btn-line btn-s needs-js filters-open" onClick={() => sheet.current?.showModal()} data-filters-phone>
              <FilterIcon width={20} height={20} /> {active ? `Filters (${active})` : "Filters"}
            </button>
            <label className="sort needs-js">
              <span>Sort by</span>
              <select ref={sorting} className="field" value={filters.sort} onChange={(e) => set({ sort: e.target.value as Sort })}>
                {sorts.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {shown.length > 0 ? (
            <ul>
              {shown.map((p, i) => (
                <li key={p.slug}>
                  <HomeRow home={p} eager={i < 2} more={comparer(p)} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="nothing" data-nothing>
              <Art name="premium/quick-access/compare-homes" sizes="120px" className="mx-auto mb-4 h-auto w-[120px]" />
              <h2 className="h3">No home matches all of these</h2>
              <p className="mt-2 text-soft">Remove a filter, or ask our team to look for you.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <EnquireButton need="Buy a home" message={`I am looking for: ${applied.join(", ")}.`}>
                  Ask our team
                </EnquireButton>
                <button type="button" className="btn btn-line" onClick={clear}>
                  Clear all
                </button>
              </div>
            </div>
          )}

          {compared.length > 0 && (
            <div className="compare-bar on-green" role="region" aria-label="Homes to compare" data-compare-bar>
              <p role="status">{compared.length === 1 ? "1 home chosen. Add one more." : `${compared.length} homes chosen`}</p>
              {compared.length > 1 && (
                <Link href={`/compare?homes=${compared.join(",")}`} className="btn btn-white btn-s">
                  Compare
                </Link>
              )}
              <button type="button" className="icon-btn text-white" aria-label="Clear the homes to compare" onClick={() => setPicked([])}>
                <CloseIcon width={20} height={20} />
              </button>
            </div>
          )}
          <Recent homes={homes} />
        </div>
      </div>

      <dialog ref={sheet} aria-labelledby="sheet-title" className="filters-sheet" data-filters-sheet>
        <div className="flex flex-none items-center justify-between border-b border-line py-2 pr-2 pl-[1.125rem]">
          <h2 id="sheet-title" className="h3">
            Filters
          </h2>
          <button type="button" aria-label="Close filters" className="icon-btn" onClick={() => sheet.current?.close()}>
            <CloseIcon />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-[1.125rem] pb-6">{fields("sheet")}</div>
        <div className="flex flex-none gap-3 border-t border-line px-[1.125rem] pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <button type="button" className="btn btn-line" onClick={clear} disabled={!active}>
            Clear all
          </button>
          <button type="button" className="btn flex-1" onClick={() => sheet.current?.close()}>
            {shown.length ? `Show ${plural(shown.length, "home")}` : "No home matches"}
          </button>
        </div>
      </dialog>
    </>
  );
}
