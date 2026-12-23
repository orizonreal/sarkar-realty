import type { AreaId, HomeTag } from "@/content/types";

export interface Filters {
  area: AreaId | "";
  homes: HomeTag | "";
  /** Budget in lakh. */
  budget: number | 0;
}
export const homeOptions: { value: HomeTag; label: string }[] = [
  { value: "2", label: "2 BHK" },
  { value: "3", label: "3 BHK" },
  { value: "4", label: "4 BHK" },
  { value: "bungalow", label: "Bungalow" },
];
export const budgetOptions = [
  { value: 60, label: "Up to ₹60 lakh" },
  { value: 75, label: "Up to ₹75 lakh" },
  { value: 100, label: "Up to ₹1 crore" },
  { value: 150, label: "Up to ₹1.5 crore" },
  { value: 250, label: "Up to ₹2.5 crore" },
];

/** Read filters from a shared link, ignoring anything we do not recognise. */
export function parseFilters(params: { get(key: string): string | null }, areaIds: string[]): Filters {
  const area = params.get("area") ?? "";
  const homes = params.get("homes") ?? "";
  const budget = Number(params.get("budget"));
  return {
    area: areaIds.includes(area) ? (area as AreaId) : "",
    homes: homeOptions.some((h) => h.value === homes) ? (homes as HomeTag) : "",
    budget: budgetOptions.some((b) => b.value === budget) ? budget : 0,
  };
}

export const applyFilters = <T extends { area: AreaId; homeTags: HomeTag[]; price: number }>(items: T[], f: Filters) =>
  items.filter(
    (p) =>
      (!f.area || p.area === f.area) &&
      (!f.homes || p.homeTags.includes(f.homes)) &&
      (!f.budget || p.price <= f.budget * 100_000),
  );

export function filterQuery(f: Filters) {
  const q = new URLSearchParams();
  if (f.area) q.set("area", f.area);
  if (f.homes) q.set("homes", f.homes);
  if (f.budget) q.set("budget", String(f.budget));
  return q.size ? `?${q}` : "";
}
