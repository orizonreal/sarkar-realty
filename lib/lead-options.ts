import { BANDS } from "@/lib/budget";

export const NOT_SURE = "Not sure yet";

/** The same price bands as the project filters, so a choice made there can fill in the form. */
export const budgets: readonly string[] = [...BANDS.map((b) => b.label), NOT_SURE];

export const visitTimes = ["Morning", "Afternoon", "Evening"] as const;

export const SELL = "Sell a property";
/** What someone can ask for. The words are what the enquiry sheet shows. */
export const needs = ["Buy a home", SELL, "Site visit", "Video call", "Home loan help", "Call back"] as const;
export type Need = (typeof needs)[number];
/** The three ways to meet, on the visit form. */
export const meetNeeds = ["Site visit", "Video call", "Call back"] as const satisfies readonly Need[];

/** Where on the website an enquiry was sent. Nothing else is accepted. */
export const sources = ["Top enquiry button", "Quick call back", "Sara chat", "Sara popup", "Home form", "Contact form", "Project page", "Home sell section", "Sell page", "Zero brokerage", "Offers", "Offers banner"] as const;
export type Source = (typeof sources)[number];

export const homeSizes = ["2 BHK", "3 BHK", "4 BHK", "Bungalow"] as const;
const SELL_MINE = "Sell my property";
const LOAN = "Home loan help";
/** Asked in Sara's two forms. */
export const lookingFors = [...homeSizes, SELL_MINE, LOAN, NOT_SURE] as const;
export const areaChoices = ["Madhyamgram", "EM Bypass", "Rajpur", "Near Sector V", "Hadapsar Pune", "Other"] as const;
/** Two of the choices say more about what someone needs than the form itself does. */
export const needFrom = (lookingFor: string): Need | undefined => (lookingFor === SELL_MINE ? SELL : lookingFor === LOAN ? LOAN : undefined);
export const propertyTypes = ["Apartment", "House or villa", "Plot", "Shop or office"] as const;
export const propertyStatuses = ["Empty", "Self-occupied", "Rented", "Under construction"] as const;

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
