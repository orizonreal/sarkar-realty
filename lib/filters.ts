import type { AreaId } from "@/content/types";
import { bandById, BANDS, inBand } from "@/lib/budget";
import type { ProjectCard, Size, Unit } from "@/lib/cards";

export type Sort = "" | "low" | "high";
export type HomeKind = "flat" | "bungalow";
/** What the Projects page shows. In every group any number of choices can be on. */
export interface Filters {
  /** Area, project or builder, as typed. */
  q: string;
  budget: string[];
  homes: Size[];
  area: AreaId[];
  type: HomeKind[];
  /** Years: RERA completion by then. */
  completion: string[];
  /** The most the buyer can pay, in lakh. Comes from "What can I afford?". */
  max: number | null;
  sort: Sort;
}
export type Group = "budget" | "homes" | "area" | "type" | "completion";

export const noFilters: Filters = { q: "", budget: [], homes: [], area: [], type: [], completion: [], max: null, sort: "" };
export const sizes: { value: Size; label: string }[] = [
  { value: "2", label: "2 BHK" },
  { value: "3", label: "3 BHK" },
  { value: "4", label: "4 BHK" },
];
export const kinds: { value: HomeKind; label: string }[] = [
  { value: "flat", label: "Flat" },
  { value: "bungalow", label: "Bungalow" },
];

/** Read the choices from the page address, ignoring anything we do not recognise. */
export function parseFilters(params: { get(key: string): string | null }): Filters {
  const list = <T extends string>(key: string, known: (v: string) => boolean) => [...new Set((params.get(key) ?? "").split(",").filter(known))] as T[];
  const homes = (params.get("homes") ?? "").split(",");
  const type = list<HomeKind>("type", (v) => v === "flat" || v === "bungalow");
  // Older links to this site asked for bungalows under "homes"
  if (homes.includes("bungalow") && !type.includes("bungalow")) type.push("bungalow");
  const max = Number(params.get("max"));
  const sort = params.get("sort");
  return {
    q: (params.get("q") ?? "").trim().slice(0, 80),
    budget: list("budget", (v) => Boolean(bandById(v))),
    homes: list<Size>("homes", (v) => sizes.some((s) => s.value === v)),
    area: list<AreaId>("area", (v) => ["north-kolkata", "south-kolkata", "sector-v", "pune"].includes(v)),
    type,
    completion: list("completion", (v) => /^20\d\d$/.test(v)),
    max: Number.isFinite(max) && max > 0 ? Math.floor(max) : null,
    sort: sort === "low" || sort === "high" ? sort : "",
  };
}

export function filterQuery(f: Filters) {
  const parts: string[] = [];
  if (f.q) parts.push(`q=${encodeURIComponent(f.q)}`);
  for (const key of ["budget", "homes", "area", "type", "completion"] as const) if (f[key].length) parts.push(`${key}=${f[key].join(",")}`);
  if (f.max) parts.push(`max=${f.max}`);
  if (f.sort) parts.push(`sort=${f.sort}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

/** How many choices are on. The order of the list is not one. */
export const countFilters = (f: Filters) => f.budget.length + f.homes.length + f.area.length + f.type.length + f.completion.length + (f.q ? 1 : 0) + (f.max ? 1 : 0);

// Words that say nothing about which project is meant
const SMALL = new Set(["in", "at", "near", "off", "the", "a", "an", "and", "by", "for", "of", "or", "home", "homes", "project", "projects", "property"]);
const split = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** Every word typed must start a word of the project's name, builder, place or homes. */
function matchesText(p: Pick<ProjectCard, "words">, q: string) {
  const own = split(p.words);
  return split(q)
    .filter((w) => !SMALL.has(w))
    .every((w) => own.some((o) => o.startsWith(w)));
}

/** The home types of a project that fit size and price together. A price on request fits no budget. */
export function matchingUnits(p: Pick<ProjectCard, "units">, f: Pick<Filters, "homes" | "budget" | "max">): Unit[] {
  const bands = BANDS.filter((b) => f.budget.includes(b.id));
  return p.units.filter((u) => {
    if (f.homes.length && !f.homes.includes(u.size)) return false;
    if (bands.length && (u.price === null || !bands.some((b) => inBand(u.price!, b)))) return false;
    return !f.max || (u.price !== null && u.price <= f.max * 100_000);
  });
}

export function applyFilters<T extends ProjectCard>(items: T[], f: Filters): T[] {
  const by = Math.max(0, ...f.completion.map(Number));
  const found = items
    .filter((p) => !f.area.length || f.area.includes(p.area))
    .filter((p) => !f.type.length || f.type.includes(p.type))
    .filter((p) => !by || (p.completion !== null && p.completion.year <= by))
    .filter((p) => !f.q || matchesText(p, f.q))
    .map((p) => ({ p, units: matchingUnits(p, f) }))
    .filter((x) => x.units.length > 0);
  // Sorted by the cheapest home that fits, so with "4 BHK" on, the 4 BHK prices count
  const price = (x: { p: T; units: Unit[] }) => Math.min(...x.units.map((u) => u.price ?? Infinity), ...(f.homes.length ? [] : [x.p.price]));
  if (f.sort) found.sort((a, b) => (f.sort === "low" ? price(a) - price(b) : price(b) - price(a)));
  return found.map((x) => x.p);
}

/** What the search box suggests: areas and places, projects, builders. */
export function suggestions(items: Pick<ProjectCard, "name" | "developer" | "locality">[], places: string[]) {
  const seen = new Set<string>();
  return [
    ...places.map((text) => ({ text, kind: "Area" })),
    ...items.map((p) => ({ text: p.name, kind: "Project" })),
    ...items.map((p) => ({ text: p.developer, kind: "Builder" })),
  ].filter((s) => !seen.has(s.text) && seen.add(s.text));
}
