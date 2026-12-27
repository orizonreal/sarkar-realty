import { BANDS } from "@/lib/budget";

export const NOT_SURE = "Not sure yet";

/** The same price bands as the home finder, so an answer given there can fill in the form. */
export const budgets: readonly string[] = [...BANDS.map((b) => b.label), NOT_SURE];

export const visitTimes = ["Morning", "Afternoon", "Evening"] as const;

/** How the buyer wants to meet. The label is what the enquiry sheet shows. */
export const meetOptions = [
  { value: "visit", label: "Site visit" },
  { value: "video", label: "Video call" },
  { value: "call", label: "Call back" },
] as const;
export type Meet = (typeof meetOptions)[number]["value"];

export const countries = [
  { code: "91", name: "India" },
  { code: "971", name: "UAE" },
  { code: "1", name: "USA, Canada" },
  { code: "44", name: "UK" },
  { code: "65", name: "Singapore" },
  { code: "61", name: "Australia" },
  { code: "974", name: "Qatar" },
  { code: "966", name: "Saudi Arabia" },
  { code: "965", name: "Kuwait" },
  { code: "968", name: "Oman" },
  { code: "973", name: "Bahrain" },
  { code: "49", name: "Germany" },
  { code: "353", name: "Ireland" },
  { code: "31", name: "Netherlands" },
  { code: "60", name: "Malaysia" },
  { code: "852", name: "Hong Kong" },
  { code: "81", name: "Japan" },
  { code: "64", name: "New Zealand" },
];
