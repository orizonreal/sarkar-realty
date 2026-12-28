import { areaChoices, budgets, countries, homeSizes, lookingFors, needs, propertyStatuses, propertyTypes, visitTimes, type Source } from "@/lib/lead-options";

/** Shared by the form and the API, so both apply the same rules. Everything but `consent` is text, empty when not given. */
export interface LeadInput {
  name: string;
  country: string;
  mobile: string;
  need: string;
  /** Project or area. */
  interest: string;
  homeSize: string;
  budget: string;
  visitDate: string;
  visitTime: string;
  message: string;
  propertyType: string;
  locality: string;
  propertySize: string;
  expectedPrice: string;
  propertyStatus: string;
  /** From Sara's two forms. */
  lookingFor: string;
  area: string;
  consent: boolean;
}
export type LeadErrors = Partial<Record<keyof LeadInput, string>>;

/** The most letters each free text may have. */
export const limits = { message: 600, locality: 100, propertySize: 60, expectedPrice: 60 } as const;

/** Returns the number as +<country><number>, or null when it cannot be valid. */
export function normaliseMobile(country: string, raw: string): string | null {
  if (!/^[\d\s()+.-]+$/.test(raw.trim())) return null;
  let digits = raw.replace(/\D/g, "");
  if (raw.trim().startsWith("+") || digits.startsWith("00")) {
    // A full international number was typed or autofilled: trust it over the dropdown.
    digits = digits.replace(/^00/, "");
    if (digits.startsWith("91")) return /^91[6-9]\d{9}$/.test(digits) ? `+${digits}` : null;
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  if (!countries.some((c) => c.code === country)) return null;
  if (country === "91") {
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    digits = digits.replace(/^0+/, "");
    return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
  }
  digits = digits.replace(/^0+/, "");
  return digits.length >= 6 && `${country}${digits}`.length <= 15 ? `+${country}${digits}` : null;
}

export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", dateStyle: "short" }).format(now);

const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const oneOf = (list: readonly string[], value: string) => value === "" || list.includes(value);

/** Only name, mobile number and consent are always needed. The Sell page also needs the kind of property and where it is. */
export function validateLead(input: LeadInput, source: Source, interests: readonly string[], now = new Date()): LeadErrors {
  const errors: LeadErrors = {};
  const name = input.name.trim();
  if (name.length < 2) errors.name = "Enter your name";
  else if (name.length > 80) errors.name = "Use 80 characters or fewer";
  if (!input.mobile.trim()) errors.mobile = "Enter your mobile number";
  else if (!normaliseMobile(input.country, input.mobile))
    errors.mobile = input.country === "91" ? "Enter a 10-digit Indian mobile number, or change the country code" : "Check this number and the country code";
  if (!(needs as readonly string[]).includes(input.need)) errors.need = "Choose what you need";
  if (!oneOf(interests, input.interest)) errors.interest = "Choose a project or area";
  if (!oneOf(homeSizes, input.homeSize)) errors.homeSize = "Choose a home size";
  if (!oneOf(budgets, input.budget)) errors.budget = "Choose a budget";
  if (input.visitDate) {
    if (!isRealDate(input.visitDate)) errors.visitDate = "Enter a valid date";
    else if (input.visitDate < todayInIndia(now)) errors.visitDate = "Choose today or a later date";
  }
  if (!oneOf(visitTimes, input.visitTime)) errors.visitTime = "Choose a time of day";
  if (!oneOf(propertyTypes, input.propertyType) || (source === "Sell page" && !input.propertyType)) errors.propertyType = "Choose the kind of property";
  if (source === "Sell page" && input.locality.trim().length < 2) errors.locality = "Enter the city and locality";
  if (!oneOf(propertyStatuses, input.propertyStatus)) errors.propertyStatus = "Choose one";
  if (!oneOf(lookingFors, input.lookingFor)) errors.lookingFor = "Choose one";
  if (!oneOf(areaChoices, input.area)) errors.area = "Choose an area";
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) if (input[key].length > limits[key]) errors[key] = `Use ${limits[key]} characters or fewer`;
  if (!input.consent) errors.consent = "Tick this box so we can contact you";
  return errors;
}
