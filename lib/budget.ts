/** The budget line: ₹40 lakh to ₹2.5 crore on a logarithmic scale. */
export const MIN_LAKH = 40;
export const MAX_LAKH = 250;
export const STEPS = 1000;

const RATIO = MAX_LAKH / MIN_LAKH;
const LAKH = 100_000;

/** Position from 0 to 1 for a price in rupees. */
export const positionOf = (rupees: number) => Math.min(1, Math.max(0, Math.log(rupees / LAKH / MIN_LAKH) / Math.log(RATIO)));

/** Slider step to a budget in rupees, rounded to a whole lakh. */
export const budgetAt = (step: number) => Math.round(MIN_LAKH * RATIO ** (step / STEPS)) * LAKH;

export const stepFor = (lakh: number) => Math.round(positionOf(lakh * LAKH) * STEPS);

/** A price band. A home belongs to it only when its starting price is inside, ends included. */
export interface Band {
  id: string;
  label: string;
  /** Fits after "homes that start ..." */
  phrase: string;
  from: number;
  to: number;
}
const TOP = Number.MAX_SAFE_INTEGER;
const band = (id: string, label: string, phrase: string, from: number, to: number): Band => ({ id, label, phrase, from: from * LAKH, to: to === TOP ? TOP : to * LAKH });

/** The three quick choices on the budget line. */
export const QUICK_BANDS: Band[] = [
  band("0-75", "Under ₹75 L", "under ₹75 lakh", 0, 75),
  band("75-150", "₹75 L to ₹1.5 Cr", "between ₹75 lakh and ₹1.5 crore", 75, 150),
  band("150", "Above ₹1.5 Cr", "above ₹1.5 crore", 150, TOP),
];

/** The choices in the search bar, the home finder, the project filters, the assistant and the enquiry form. */
export const BANDS: Band[] = [
  band("0-60", "Up to ₹60 lakh", "up to ₹60 lakh", 0, 60),
  band("60-75", "₹60 to 75 lakh", "between ₹60 and 75 lakh", 60, 75),
  band("75-100", "₹75 lakh to ₹1 crore", "between ₹75 lakh and ₹1 crore", 75, 100),
  band("100-150", "₹1 to 1.5 crore", "between ₹1 and 1.5 crore", 100, 150),
  band("150", "Above ₹1.5 crore", "above ₹1.5 crore", 150, TOP),
];
export const bandById = (id: string) => BANDS.find((b) => b.id === id);
export const isTop = (rupees: number) => rupees >= TOP;

export const inBand = (price: number, b: Pick<Band, "from" | "to">) => price >= b.from && price <= b.to;

/** Lowest starting price first. */
export const inRange = <T extends { price: number }>(items: T[], range: Band) =>
  items.filter((p) => inBand(p.price, range)).sort((a, b) => a.price - b.price);

/** For the line itself: everything that starts at or below the budget. Closest first. */
export const matching = <T extends { price: number }>(items: T[], budget: number) =>
  items.filter((p) => p.price <= budget).sort((a, b) => b.price - a.price);
