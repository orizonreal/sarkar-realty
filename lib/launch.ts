// Relative paths here: next.config.ts loads this file, and it does not know the "@/" shortcut.
import { agentStates, company, reraSites } from "../content/company";
import { projects } from "../content/projects";

export const WEBHOOK = /^https:\/\/script\.google\.com\/.+\/exec$/;

/**
 * What must be in place before the site may appear in search engines. While anything here is missing, every page
 * says noindex and `npm run check:launch` fails. One list for both, so they can never disagree.
 */
export function launchGaps(env: Record<string, string | undefined> = process.env): string[] {
  const gaps: string[] = [];
  if (env.SITE_LAUNCH_APPROVED !== "true") gaps.push("SITE_LAUNCH_APPROVED must be set to true in Vercel Production");
  for (const state of agentStates) {
    if (company.agentRera[state].number) continue;
    const live = projects.filter((p) => p.published && p.state === state);
    if (live.length) gaps.push(`${reraSites[state].name} agent registration number. Published without it: ${live.map((p) => p.name).join(", ")}`);
  }
  if (!company.email) gaps.push("Email address");
  if (!company.address) gaps.push("Office address");
  const webhook = env.LEAD_WEBHOOK_URL;
  if (!webhook) gaps.push("LEAD_WEBHOOK_URL is not set, so the form cannot deliver enquiries");
  else if (!WEBHOOK.test(webhook)) gaps.push("LEAD_WEBHOOK_URL must be the Google web app address: https://script.google.com/ ... /exec");
  if ((env.LEAD_WEBHOOK_SECRET ?? "").length < 20) gaps.push("LEAD_WEBHOOK_SECRET is not set, or is shorter than 20 characters");
  return gaps;
}

/** Preview and development deployments remain noindex even if their launch settings are filled in. */
export function productionIndexingAllowed(env: Record<string, string | undefined> = process.env): boolean {
  return env.VERCEL_ENV === "production" && launchGaps(env).length === 0;
}

const DAY = 86_400_000;
/** Days of warning before one of our agent registrations runs out. */
export const RERA_WARNING_DAYS = 60;

/** Agent registrations that have run out, or will within 60 days. The number is valid up to and including its last day. */
export function reraWarnings(now = new Date()): string[] {
  const today = Date.parse(now.toISOString().slice(0, 10));
  return agentStates.flatMap((key) => {
    const { state, number, validUntil } = company.agentRera[key];
    const left = Math.round((Date.parse(validUntil) - today) / DAY);
    if (left > RERA_WARNING_DAYS) return [];
    return [left < 0 ? `${state} agent RERA ${number} EXPIRED on ${validUntil}. Renew it and update content/company.ts` : `${state} agent RERA ${number} expires on ${validUntil}, in ${left} ${left === 1 ? "day" : "days"}. Renew it and update content/company.ts`];
  });
}
