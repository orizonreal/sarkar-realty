import { calculateEmi } from "@/lib/emi";

/** What the buyer typed, as text. Empty means it has not been added. */
export interface CostInput {
  price: string;
  /** Percent of the price. */
  gst: string;
  /** Percent of the price. */
  stamp: string;
  /** Rupees. */
  other: string;
  own: string;
  /** Percent a year. */
  rate: string;
  years: string;
}

/** Nothing is assumed: every rate and charge starts empty. */
export const emptyCost: CostInput = { price: "", gst: "", stamp: "", other: "", own: "", rate: "", years: "20" };

const labels = { gst: "GST", stamp: "stamp duty and registration", other: "parking and other charges" } as const;
type Key = keyof typeof labels;

export function calculateCost(c: CostInput) {
  const price = Number(c.price) || 0;
  const amount = (k: Key) => (c[k] === "" ? null : Math.round(k === "other" ? Number(c.other) : (price * Number(c[k])) / 100));
  const keys = Object.keys(labels) as Key[];
  const extras = keys.flatMap((k) => {
    const value = amount(k);
    return value === null ? [] : [{ label: labels[k].replace(/^./, (x) => x.toUpperCase()), amount: value }];
  });
  const missing = keys.filter((k) => c[k] === "").map((k) => labels[k]);
  const total = price + extras.reduce((sum, e) => sum + e.amount, 0);
  const own = Number(c.own) || 0;
  const loan = Math.max(0, total - own);
  const emi = price > 0 && loan > 0 && c.rate !== "" ? calculateEmi(loan, Number(c.rate), Number(c.years)) : null;
  return { price, extras, missing, total, own, loan, emi };
}

/** The most someone can spend: the loan their EMI pays back, and their own money. Rounded down to ₹10,000. */
export function affordable(emi: number, own: number, annualRate: number, years: number): number | null {
  const months = Math.round(years * 12);
  if (!(emi > 0) || !(own >= 0) || !(annualRate >= 0) || annualRate > 50 || !(months > 0) || months > 480) return null;
  const r = annualRate / 1200;
  const loan = r === 0 ? emi * months : (emi * ((1 + r) ** months - 1)) / (r * (1 + r) ** months);
  return Math.floor((loan + own) / 10_000) * 10_000;
}

/** Size of one unit in square feet. */
export const areaUnits = [
  { name: "Square feet", size: 1 },
  { name: "Square metres", size: 10.7639 },
  { name: "Square yards", size: 9 },
  { name: "Katha (West Bengal)", size: 720 },
  { name: "Acres", size: 43_560 },
] as const;

export function convertArea(value: number, from: number) {
  const feet = value * from;
  return areaUnits
    .filter((u) => u.size !== from)
    .map((u) => ({ name: u.name, value: (feet / u.size).toLocaleString("en-IN", { maximumFractionDigits: u.size > 5000 ? 4 : 2 }) }));
}

export const digits = (s: string) => s.replace(/\D/g, "").slice(0, 10);
export const decimal = (s: string) => s.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 9);
/** 8130000 -> 81,30,000 while typing */
export const grouped = (s: string) => (s === "" ? "" : Number(s).toLocaleString("en-IN"));
