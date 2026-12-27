import { budgets, countries, meetOptions, visitTimes } from "@/lib/lead-options";

/** Shared by the form and the API, so both apply the same rules. */
export interface LeadInput {
  name: string;
  country: string;
  mobile: string;
  interest: string;
  budget: string;
  /** How they want to meet: a site visit, a video call or a call back. */
  meet: string;
  visitDate: string;
  visitTime: string;
  consent: boolean;
}
export type LeadErrors = Partial<Record<keyof LeadInput, string>>;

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

export function validateLead(input: LeadInput, interests: string[], now = new Date()): LeadErrors {
  const errors: LeadErrors = {};
  const name = input.name.trim();
  if (name.length < 2) errors.name = "Enter your name";
  else if (name.length > 80) errors.name = "Use 80 characters or fewer";
  if (!input.mobile.trim()) errors.mobile = "Enter your mobile number";
  else if (!normaliseMobile(input.country, input.mobile))
    errors.mobile =
      input.country === "91" ? "Enter a 10-digit Indian mobile number, or change the country code" : "Check this number and the country code";
  if (!interests.includes(input.interest)) errors.interest = "Choose a project or area";
  if (!budgets.includes(input.budget)) errors.budget = "Choose a budget";
  if (input.meet && !meetOptions.some((m) => m.value === input.meet)) errors.meet = "Choose how you want to meet";
  if (input.visitDate) {
    if (!isRealDate(input.visitDate)) errors.visitDate = "Enter a valid date";
    else if (input.visitDate < todayInIndia(now)) errors.visitDate = "Choose today or a later date";
  }
  if (input.visitTime && !(visitTimes as readonly string[]).includes(input.visitTime)) errors.visitTime = "Choose a time of day";
  if (!input.consent) errors.consent = "Tick this box so we can contact you";
  return errors;
}
