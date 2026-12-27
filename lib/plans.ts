import type { Photo } from "@/lib/cards";

const SIZE = /\d BHK(?: \+ \d+T)?(?: \+ servant quarter)?/g;
const sizesIn = (text: string) => text.match(SIZE) ?? [];

/** "3 BHK + 2T" -> "3 BHK, 2 toilets" */
export const homeLabel = (name: string) => name.replace(/ \+ (\d+)T/, ", $1 toilets").replace(" + ", ", ").replace(/ \(G\+1.*\)/, "");

/**
 * The floor plans that belong to one home type, read from their captions. Whole floors of the same tower and the
 * site plan follow. When no caption names this type, every plan of the project is shown.
 */
export function plansForHome(name: string, all: string[], plans: Photo[]): Photo[] {
  const size = sizesIn(name)[0];
  const others = all.filter((x) => x !== name).flatMap(sizesIn);
  const own = plans.filter((p) => sizesIn(p.caption).some((s) => s === size || (s.startsWith(`${size} +`) && !others.includes(s))));
  const towers = new Set(own.map((p) => p.group));
  const shared = plans.filter((p) => !sizesIn(p.caption).length && (towers.has(p.group) || /site/i.test(p.caption)));
  return (own.length ? [...own, ...shared] : plans).map((p) => ({
    ...p,
    // "Unit A, 3 BHK + 2T" needs its tower beside it once towers are mixed
    caption: /^Tower/.test(p.group ?? "") && !p.caption.startsWith("Tower") ? `${p.group}. ${p.caption}` : p.caption,
  }));
}
