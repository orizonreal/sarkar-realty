// Lists everything still missing. Exits with an error while anything on the "must fix" list is open.
import { existsSync, readFileSync } from "node:fs";
import { company, namesToCheck, reraSites } from "../content/company";
import { projects } from "../content/projects";
import { services } from "../content/services";

for (const file of [".env.local", ".env.production.local", ".env.production", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

type Media = { art: Record<string, number[]>; founder: unknown; projects: Record<string, { photos: unknown[]; plans: unknown[] }> };
const media: Media = JSON.parse(readFileSync("content/media.generated.json", "utf8"));

const mustFix: string[] = [];
const missing: string[] = [];

for (const state of ["WB", "MH"] as const) {
  const live = projects.filter((p) => p.published && p.state === state);
  if (company.agentRera[state]) continue;
  const text = `${reraSites[state].name} agent registration number`;
  if (live.length) mustFix.push(`${text}. Published without it: ${live.map((p) => p.name).join(", ")}`);
  else missing.push(text);
}
const webhook = process.env.LEAD_WEBHOOK_URL;
if (!webhook) mustFix.push("LEAD_WEBHOOK_URL is not set, so the form cannot deliver enquiries");
else if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(webhook)) mustFix.push("LEAD_WEBHOOK_URL must be the Google web app address: https://script.google.com/ ... /exec");
if ((process.env.LEAD_WEBHOOK_SECRET ?? "").length < 20) mustFix.push("LEAD_WEBHOOK_SECRET is not set, or is shorter than 20 characters");
if (!company.email) mustFix.push("Email address");
if (!company.address) mustFix.push("Office address");

if (!company.social.length) missing.push("Social media links");
if (!media.founder) missing.push("Founder photo (assets-source/brand/founder.jpg)");
for (const s of services) if (!media.art[s.art]) missing.push(`Art file ${s.art} (text-only layout in use)`);
for (const p of projects) {
  const m = media.projects[p.slug] ?? { photos: [], plans: [] };
  const gaps = [!m.photos.length && "photos", !m.plans.length && "floor plans"].filter(Boolean);
  if (gaps.length) missing.push(`${p.name}: ${gaps.join(", ")}`);
  for (const item of p.toConfirm) missing.push(`${p.name}: confirm ${item.charAt(0).toLowerCase()}${item.slice(1)}`);
}
missing.push("Privacy page: how long enquiries are kept, and how someone can have theirs deleted. The page says nothing about it until this is confirmed");
missing.push(`Check the spelling, then add to the About page: ${namesToCheck.join(", ")}`);
if (!process.env.NEXT_PUBLIC_GA_ID) missing.push("NEXT_PUBLIC_GA_ID (optional)");
if (!process.env.NEXT_PUBLIC_META_PIXEL_ID) missing.push("NEXT_PUBLIC_META_PIXEL_ID (optional)");

const print = (title: string, items: string[]) => console.log(`\n${title}\n${items.map((i) => `  - ${i}`).join("\n") || "  none"}`);
print(`Must fix before launch (${mustFix.length})`, mustFix);
print(`Missing or to confirm (${missing.length})`, missing);
console.log(mustFix.length ? "\nNot ready to launch.\n" : "\nReady to launch.\n");
process.exit(mustFix.length ? 1 : 0);
