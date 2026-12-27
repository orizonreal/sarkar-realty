import { calculateEmi } from "@/lib/emi";

export type Unit = "%" | "₹";
/** One extra cost as typed: a share of the price or a fixed amount. Empty means the buyer has not entered it. */
export interface Extra {
  value: string;
  unit: Unit;
}
export interface CostInput {
  price: string;
  gst: Extra;
  stamp: Extra;
  registration: Extra;
  parking: string;
  other: string;
  own: string;
  rate: string;
  years: string;
}

/** Nothing is assumed: every rate and charge starts empty. */
export const emptyCost: CostInput = {
  price: "",
  gst: { value: "", unit: "%" },
  stamp: { value: "", unit: "%" },
  registration: { value: "", unit: "%" },
  parking: "",
  other: "",
  own: "",
  rate: "",
  years: "20",
};

const labels = { gst: "GST", stamp: "Stamp duty", registration: "Registration", parking: "Parking", other: "Other charges" } as const;

export function calculateCost(c: CostInput) {
  const price = Number(c.price) || 0;
  const share = (e: Extra) => (e.value === "" ? null : e.unit === "%" ? (price * Number(e.value)) / 100 : Number(e.value));
  const fixed = (v: string) => (v === "" ? null : Number(v));
  const amounts = { gst: share(c.gst), stamp: share(c.stamp), registration: share(c.registration), parking: fixed(c.parking), other: fixed(c.other) };
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const extras = keys.flatMap((k) => (amounts[k] === null ? [] : [{ label: labels[k], amount: Math.round(amounts[k]) }]));
  const missing = keys.filter((k) => amounts[k] === null).map((k) => (k === "gst" ? "GST" : labels[k].toLowerCase()));
  const total = price + extras.reduce((sum, e) => sum + e.amount, 0);
  const own = Number(c.own) || 0;
  const loan = Math.max(0, total - own);
  const emi = price > 0 && loan > 0 && c.rate !== "" ? calculateEmi(loan, Number(c.rate), Number(c.years)) : null;
  return { price, extras, missing, total, own, loan, emi };
}
