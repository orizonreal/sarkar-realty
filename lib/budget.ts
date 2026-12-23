/** The budget line: ₹40 lakh to ₹2.5 crore on a logarithmic scale. */
export const MIN_LAKH = 40;
export const MAX_LAKH = 250;
export const STEPS = 1000;
export const DEFAULT_LAKH = 100;

const RATIO = MAX_LAKH / MIN_LAKH;

/** Position from 0 to 1 for a price in rupees. */
export const positionOf = (rupees: number) =>
  Math.min(1, Math.max(0, Math.log(rupees / 100_000 / MIN_LAKH) / Math.log(RATIO)));

/** Slider step to a budget in rupees, rounded to a whole lakh. */
export const budgetAt = (step: number) => Math.round(MIN_LAKH * RATIO ** (step / STEPS)) * 100_000;

export const stepFor = (lakh: number) => Math.round(positionOf(lakh * 100_000) * STEPS);

/** The quick choices. Each one shows only homes that start inside its range. `lakh` is where the handle goes. */
export const RANGES = [
  { label: "Under ₹75 L", phrase: "under ₹75 lakh", from: MIN_LAKH, lakh: 75, fits: (price: number) => price < 7_500_000 },
  { label: "₹75 L to ₹1.5 Cr", phrase: "between ₹75 lakh and ₹1.5 crore", from: 75, lakh: 150, fits: (price: number) => price >= 7_500_000 && price <= 15_000_000 },
  { label: "Above ₹1.5 Cr", phrase: "above ₹1.5 crore", from: 150, lakh: MAX_LAKH, fits: (price: number) => price > 15_000_000 },
];
export type Range = (typeof RANGES)[number];

/** Lowest starting price first. */
export const inRange = <T extends { price: number }>(items: T[], range: Range) =>
  items.filter((p) => range.fits(p.price)).sort((a, b) => a.price - b.price);

/** For the line itself: everything that starts at or below the budget. Closest first. */
export const matching = <T extends { price: number }>(items: T[], budget: number) =>
  items.filter((p) => p.price <= budget).sort((a, b) => b.price - a.price);
