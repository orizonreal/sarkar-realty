// Lists everything still missing. Exits with an error, and the site stays hidden from Google, while anything on the
// "must fix" list is open.
import { existsSync, readFileSync } from "node:fs";
import { agentStates, company, namesToCheck, statementsToConfirm } from "../content/company";
import { projects } from "../content/projects";
import { services } from "../content/services";
import { launchGaps, RERA_WARNING_DAYS, reraWarnings } from "../lib/launch";

for (const file of [".env.local", ".env.production.local", ".env.production", ".env"]) if (existsSync(file)) process.loadEnvFile(file);

type Media = { art: Record<string, number[]>; founder: unknown; projects: Record<string, { photos: unknown[]; plans: unknown[] }> };
const media: Media = JSON.parse(readFileSync("content/media.generated.json", "utf8"));

// The same list keeps the whole site on "noindex". See app/layout.tsx and next.config.ts.
const mustFix = launchGaps();
const missing: string[] = [];

if (!company.social.length) missing.push("Social media links");
if (!media.founder) missing.push("Founder photo (assets-source/brand/monotosh-sarkar.png)");
for (const s of services) if (!media.art[s.art]) missing.push(`Art file ${s.art} (another picture or a text layout is used instead)`);
for (const p of projects) {
  const m = media.projects[p.slug] ?? { photos: [], plans: [] };
  const gaps = [!m.photos.length && "photos", !m.plans.length && "floor plans"].filter(Boolean);
  if (gaps.length) missing.push(`${p.name}: ${gaps.join(", ")}`);
  for (const item of p.toConfirm) missing.push(`${p.name}: confirm ${item.charAt(0).toLowerCase()}${item.slice(1)}`);
}
missing.push("Confirm: the hero uses the Crown at Aquaview picture, which is 1,836px wide. A 2,560px original would be sharper on large screens");
missing.push("Privacy page: how long enquiries are kept, and how someone can have theirs deleted. The page says nothing about it until this is confirmed");
missing.push(`Check the spelling, then add to the About page: ${namesToCheck.join(", ")}`);
if (!process.env.NEXT_PUBLIC_GA_ID) missing.push("NEXT_PUBLIC_GA_ID (optional)");
if (!process.env.NEXT_PUBLIC_META_PIXEL_ID) missing.push("NEXT_PUBLIC_META_PIXEL_ID (optional)");

if (!process.env.ANTHROPIC_API_KEY) missing.push("ANTHROPIC_API_KEY (optional). The assistant works without it");

const print = (title: string, items: string[]) => console.log(`\n${title}\n${items.map((i) => `  - ${i}`).join("\n") || "  none"}`);
const warnings = reraWarnings();
print(`Agent RERA: warnings start ${RERA_WARNING_DAYS} days before the last day`, [
  ...agentStates.map((k) => `${company.agentRera[k].state}: ${company.agentRera[k].number}, valid until ${company.agentRera[k].validUntil}`),
  ...warnings.map((w) => `WARNING: ${w}`),
]);
print(`Must fix before launch (${mustFix.length})`, mustFix);
print(`Missing or to confirm (${missing.length})`, missing);
print(`Client to confirm: statements that are on the site now (${statementsToConfirm.length})`, statementsToConfirm);
console.log(
  mustFix.length
    ? "\nNot ready to launch. Until the first list is empty, every page tells search engines not to list the site (noindex).\n"
    : "\nReady to launch. Build again with these settings: the new build lets search engines list the site.\n",
);
process.exit(mustFix.length ? 1 : 0);
