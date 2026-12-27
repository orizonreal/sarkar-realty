import type { Photo } from "@/lib/cards";

export interface PlanGroup {
  label: string;
  plans: Photo[];
}
const WHOLE = "Whole floors";
const SITE = "Site plan";

/** Floor plans by home type, read from their captions. A floor that holds several types appears under each. */
export function plansByHome(plans: Photo[]): PlanGroup[] {
  const groups = new Map<string, Photo[]>();
  for (const plan of plans) {
    const types = [...new Set([...plan.caption.matchAll(/\d BHK(?: \+ \d+T)?/g)].map((m) => m[0]))];
    const keys = types.length ? types : [/site/i.test(plan.caption) ? SITE : WHOLE];
    // "Unit A, 3 BHK + 2T" needs its tower beside it once towers are mixed
    const tower = /^Tower/.test(plan.group ?? "") && !plan.caption.startsWith("Tower") ? `${plan.group}. ` : "";
    for (const key of keys) groups.set(key, [...(groups.get(key) ?? []), { ...plan, caption: `${tower}${plan.caption}` }]);
  }
  const rank = (label: string) => (label === SITE ? "z" : label === WHOLE ? "y" : label);
  const list = [...groups].map(([label, items]) => ({ label, plans: items })).sort((a, b) => rank(a.label).localeCompare(rank(b.label)));
  // Without home types in the captions, one list is clearer than buttons
  return list.some((g) => /BHK/.test(g.label)) ? list : [{ label: "", plans }];
}
