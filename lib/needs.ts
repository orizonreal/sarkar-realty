import type { AreaId, HomeTag } from "@/content/types";
import { areas } from "@/content/areas";
import type { ProjectCard } from "@/lib/projects";
import { BANDS, inBand, isTop } from "@/lib/budget";
import { formatPrice } from "@/lib/format";
import { budgets, NOT_SURE } from "@/lib/lead-options";

/** What a buyer is looking for. "any" means they were asked and are open to all. */
export interface Needs {
  purpose?: "live" | "invest";
  area?: AreaId | "any";
  homes?: HomeTag | "any";
  budget?: { from: number; to: number; label: string } | "any";
  when?: "soon" | "year" | "looking";
}

export const purposeOptions = [
  { value: "live", label: "To live in", phrase: "to live in" },
  { value: "invest", label: "As an investment", phrase: "as an investment" },
] as const;
export const areaOptions = areas.map((a) => ({ value: a.id, label: a.name, detail: a.places }));
export const homeChoices: { value: HomeTag; label: string }[] = [
  { value: "2", label: "2 BHK" },
  { value: "3", label: "3 BHK" },
  { value: "4", label: "4 BHK" },
  { value: "bungalow", label: "Bungalow" },
];
export const whenOptions = [
  { value: "soon", label: "Within 3 months", phrase: "within 3 months" },
  { value: "year", label: "This year or next", phrase: "this year or next" },
  { value: "looking", label: "Just looking for now", phrase: "just looking for now" },
] as const;

export const areaName = (id: AreaId) => areas.find((a) => a.id === id)!.name;
const placesOf = (id: AreaId) => areas.find((a) => a.id === id)!.places;
export const homeLabel = (tag: HomeTag) => homeChoices.find((h) => h.value === tag)!.label;

/** "3 BHK, North Kolkata (Madhyamgram), up to ₹60 lakh, to live in" */
export function describeNeeds(n: Needs): string {
  return [
    n.homes && n.homes !== "any" && homeLabel(n.homes),
    n.area && n.area !== "any" && `${areaName(n.area)} (${placesOf(n.area)})`,
    n.budget && n.budget !== "any" && n.budget.label.replace(/^(Up|Above|Around)/, (w) => w.toLowerCase()),
    n.purpose && purposeOptions.find((p) => p.value === n.purpose)!.phrase,
    n.when && `buying ${whenOptions.find((w) => w.value === n.when)!.phrase}`.replace("buying just", "just"),
  ]
    .filter(Boolean)
    .join(", ");
}

/** The matching choice in the enquiry form. */
export function leadBudget(n: Needs): (typeof budgets)[number] {
  if (!n.budget || n.budget === "any") return NOT_SURE;
  const { from, to } = n.budget;
  const point = isTop(to) ? from + 1 : to;
  return BANDS.find((b) => inBand(point, b))?.label ?? NOT_SURE;
}

/** The starting price that matters for this buyer: of the home size they want, or of the project. */
export function priceFor(p: ProjectCard, homes: Needs["homes"]) {
  const own = homes && homes !== "any" ? p.homePrices.find((h) => h.tag === homes) : undefined;
  if (homes && homes !== "any" && !own) return { known: false as const, amount: null, label: "" };
  return own ? { known: own.from !== null, amount: own.from, label: own.label } : { known: true, amount: p.price, label: "" };
}

export interface Pick {
  project: ProjectCard;
  exact: boolean;
  /** Why it fits. */
  reasons: string[];
  /** What does not fit, in plain words. */
  misses: string[];
}

const about = (p: ProjectCard) => (p.priceText.includes("about") ? "about " : "");

function judge(p: ProjectCard, n: Needs): Pick & { gap: number } {
  const reasons: string[] = [];
  const misses: string[] = [];
  let gap = 0;
  const wantsHome = n.homes && n.homes !== "any" ? n.homes : undefined;
  const own = wantsHome ? p.homePrices.find((h) => h.tag === wantsHome) : undefined;

  if (n.area && n.area !== "any") {
    if (p.area === n.area) reasons.push(`It is in the area you chose: ${p.locality}.`);
    else {
      misses.push(`It is in ${p.locality}, not ${areaName(n.area).replace(/^(?!Near )/, "in ").replace(/^Near /, "near ")}.`);
      gap += 2.2;
    }
  }
  if (wantsHome) {
    if (own) reasons.push(`${own.label === "Bungalow" ? "Bungalows" : `${own.label} homes`} here have ${own.carpet.replace(/^About/, "about")} carpet area.`);
    else {
      misses.push(`It has ${p.homes}, not ${homeLabel(wantsHome) === "Bungalow" ? "bungalows" : homeLabel(wantsHome)}.`);
      gap += 2;
    }
  }
  const { amount, label } = own || !wantsHome ? priceFor(p, n.homes) : { amount: p.price, label: "" };
  if (n.budget && n.budget !== "any") {
    if (amount === null) {
      misses.push(`The ${label} price is on request, so we cannot say if it fits your budget.`);
      gap += 1;
    } else {
      const start = `${label ? `${label} starts` : "Homes start"} at ${about(p)}${formatPrice(amount)}`;
      if (inBand(amount, n.budget)) reasons.push(`${start}, inside your budget.`);
      else if (amount > n.budget.to) {
        misses.push(`${start}, above your budget.`);
        gap += 0.5 + Math.log(amount / n.budget.to) * 3;
      } else {
        misses.push(`${start}, below the range you chose.`);
        gap += 0.3 + Math.log(n.budget.from / amount);
      }
    }
  } else if (amount !== null) reasons.push(`${label ? `${label} starts` : "Homes start"} at ${about(p)}${formatPrice(amount)}.`);
  return { project: p, exact: misses.length === 0, reasons, misses, gap };
}

/** The best one to three homes. Exact matches only, or the closest ones when nothing matches. `from` gives the next ones. */
export function recommend(projects: ProjectCard[], n: Needs, from = 0): { exact: boolean; picks: Pick[]; total: number } {
  const all = projects.map((p) => judge(p, n));
  const cost = (x: Pick) => priceFor(x.project, n.homes).amount ?? x.project.price;
  const exact = all.filter((x) => x.exact);
  if (exact.length) {
    // Closest to the budget first. Without a budget, lowest price first.
    const down = n.budget && n.budget !== "any" && !isTop(n.budget.to);
    exact.sort((a, b) => (down ? cost(b) - cost(a) : cost(a) - cost(b)));
    return { exact: true, picks: exact.slice(from, from + 3), total: exact.length };
  }
  const near = all.sort((a, b) => a.gap - b.gap);
  return { exact: false, picks: near.slice(0, 2), total: 0 };
}
