// Short summary of a Playwright JSON report: node tests/summary.mjs <file>
import { readFileSync } from "node:fs";
const r = JSON.parse(readFileSync(process.argv[2], "utf8"));
const out = new Map();
const walk = (s) => { s.suites?.forEach(walk); s.specs?.forEach((x) => x.tests.forEach((t) => { if (t.status === "unexpected") { const m = (t.results.at(-1).error?.message ?? "").replace(/\x1b\[[0-9;]*m/g, "").split("\n").filter((l) => l.trim()).slice(0, 12).join("\n   "); const k = `${x.title}\n   ${m}`; out.set(k, [...(out.get(k) ?? []), t.projectName]); } })); };
r.suites.forEach(walk);
console.log(r.stats);
for (const [k, v] of out) console.log(`\n✗ [${v}] ${k}`);
