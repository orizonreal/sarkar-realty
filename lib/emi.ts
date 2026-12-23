export interface Emi {
  monthly: number;
  interest: number;
  total: number;
}

/** Standard reducing-balance EMI. Returns null when the inputs do not make a loan. */
export function calculateEmi(principal: number, annualRate: number, years: number): Emi | null {
  const months = Math.round(years * 12);
  if (!(principal > 0) || !(annualRate >= 0) || annualRate > 50 || !(months > 0) || months > 480) return null;
  const r = annualRate / 1200;
  const monthly = r === 0 ? principal / months : (principal * r * (1 + r) ** months) / ((1 + r) ** months - 1);
  const total = monthly * months;
  return { monthly, total, interest: total - principal };
}
