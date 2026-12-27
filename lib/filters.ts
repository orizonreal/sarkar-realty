import type { AreaId, HomeTag } from "@/content/types";
import type { HomePrice } from "@/lib/projects";
import { bandById, inBand } from "@/lib/budget";
import { homeChoices } from "@/lib/needs";

export interface Filters {
  area: AreaId | "";
  homes: HomeTag | "";
  /** The id of a price band, such as "60-75". */
  budget: string;
}

/** Read filters from a shared link, ignoring anything we do not recognise. */
export function parseFilters(params: { get(key: string): string | null }, areaIds: string[]): Filters {
  const area = params.get("area") ?? "";
  const homes = params.get("homes") ?? "";
  const budget = params.get("budget") ?? "";
  return {
    area: areaIds.includes(area) ? (area as AreaId) : "",
    homes: homeChoices.some((h) => h.value === homes) ? (homes as HomeTag) : "",
    budget: bandById(budget) ? budget : "",
  };
}

/** Only homes that start inside the chosen price band. With a size chosen, the price of that size counts. */
export function applyFilters<T extends { area: AreaId; homeTags: HomeTag[]; price: number; homePrices: HomePrice[] }>(items: T[], f: Filters) {
  const range = bandById(f.budget);
  return items.filter((p) => {
    if (f.area && p.area !== f.area) return false;
    if (f.homes && !p.homeTags.includes(f.homes)) return false;
    if (!range) return true;
    const price = f.homes ? p.homePrices.find((h) => h.tag === f.homes)!.from : p.price;
    return price !== null && inBand(price, range);
  });
}

export function filterQuery(f: Filters) {
  const q = new URLSearchParams();
  if (f.area) q.set("area", f.area);
  if (f.homes) q.set("homes", f.homes);
  if (f.budget) q.set("budget", f.budget);
  return q.size ? `?${q}` : "";
}
