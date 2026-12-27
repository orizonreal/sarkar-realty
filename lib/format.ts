import { company } from "@/content/company";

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
/** Keeps "₹40 lakh" on one line. */
export const keepPrices = (text: string) => text.replace(/(\d) (lakh|crore)\b/g, "$1\u00a0$2");

export function formatCarpet([min, max]: [number, number], about = false) {
  const n = (v: number) => v.toLocaleString("en-IN");
  return `${about ? "About " : ""}${min === max ? n(min) : `${n(min)} to ${n(max)}`}\u00a0sq\u00a0ft`;
}

/** "2030-03-09" -> "9 March 2030", kept on one line */
export const formatDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replaceAll(" ", "\u00a0");

export const mapUrl = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
export const officeMapUrl = mapUrl(company.address);

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
