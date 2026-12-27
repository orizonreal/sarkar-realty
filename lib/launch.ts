// Relative paths here: next.config.ts loads this file, and it does not know the "@/" shortcut.
import { company, reraSites } from "../content/company";
import { projects } from "../content/projects";

export const WEBHOOK = /^https:\/\/script\.google\.com\/.+\/exec$/;

/**
 * What must be in place before the site may appear in search engines. While anything here is missing, every page
 * says noindex and `npm run check:launch` fails. One list for both, so they can never disagree.
 */
export function launchGaps(env: Record<string, string | undefined> = process.env): string[] {
  const gaps: string[] = [];
  for (const state of ["WB", "MH"] as const) {
    if (company.agentRera[state]) continue;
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
