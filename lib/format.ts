const LAKH = 100_000;
const CRORE = 10_000_000;

const trim = (n: number) => String(Number(n.toFixed(2)));

/** 4800000 -> "₹48 lakh", 8130000 -> "₹81.30 lakh", 10700000 -> "₹1.07 crore" */
export function formatPrice(rupees: number, style: "long" | "short" = "long") {
  if (rupees >= CRORE) return `₹${trim(rupees / CRORE)} ${style === "long" ? "crore" : "Cr"}`;
  const lakh = Number((rupees / LAKH).toFixed(2));
  const text = Number.isInteger(lakh) ? String(lakh) : lakh.toFixed(2);
  return `₹${text} ${style === "long" ? "lakh" : "L"}`;
}

export const fromPrice = (rupees: number, approximate = false) =>
  `From ${approximate ? "about " : ""}${formatPrice(rupees)}`;

export const formatRupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/** Keeps "551 sq ft" on one line. */
export const keepUnits = (text: string) => text.replace(/(\d) sq ft/g, "$1\u00a0sq\u00a0ft");

export function formatCarpet([min, max]: [number, number], about = false) {
  const n = (v: number) => v.toLocaleString("en-IN");
  return `${about ? "About " : ""}${min === max ? n(min) : `${n(min)} to ${n(max)}`}\u00a0sq\u00a0ft`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
