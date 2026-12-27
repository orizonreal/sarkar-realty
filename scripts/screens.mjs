// Pictures of every page, the home finder and the assistant. The site must be running (npm run build, npm run start).
//   npm run screens                                       phone and desktop, into screenshots/final
//   node scripts/screens.mjs <folder> <widths> <browser> <only>    e.g. reports/look 320,1920 webkit home,finder-result
import { mkdirSync } from "node:fs";
import { chromium, webkit } from "@playwright/test";

const [out = "screenshots/final", widths = "390,1440", engine = "chromium", only] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3000";

const chat = async (page, ...lines) => {
  await page.locator('[data-open="ask"]:visible').last().click();
  const box = page.locator("[data-assistant]");
  await box.waitFor();
  for (const line of lines) {
    await box.locator("#assistant-text").fill(line);
    await box.getByRole("button", { name: "Send", exact: true }).click();
    await page.waitForTimeout(500);
  }
};
const finder = async (page, ...answers) => {
  await page.waitForFunction(() => window.srReady);
  await page.locator('#services [data-open="find"]').click();
  const box = page.locator("[data-finder]");
  await box.waitFor();
  for (const name of answers) await box.getByRole("button", { name }).first().click();
};

const shots = [
  ["home", "/"],
  ["projects", "/projects"],
  ...["dtc-good-earth", "majestique-rhythm-county", "srijan-spacia", "srijan-orizon", "srijan-nirvana", "crown-at-aquaview"].map((s) => [`project-${s}`, `/projects/${s}`]),
  ["compare", "/compare?homes=srijan-spacia,dtc-good-earth,srijan-orizon"],
  ["saved", "/saved"],
  ["sell", "/sell"],
  ...["north-kolkata", "south-kolkata", "sector-v", "pune"].map((s) => [`area-${s}`, `/areas/${s}`]),
  ["guide-rera", "/guides/rera-registration"],
  ["guide-abroad", "/guides/buying-from-abroad"],
  ["services", "/services"],
  ["about", "/about"],
  ["buyers-guide", "/buyers-guide"],
  ["contact", "/contact"],
  ["privacy", "/privacy"],
  ["terms", "/terms"],
  ["not-found", "/this-page-does-not-exist"],
  ["finder-question", "/", (p) => finder(p, "To live in")],
  ["finder-result", "/", (p) => finder(p, "To live in", "North Kolkata", "3 BHK", "₹75 lakh to ₹1 crore", "Within 3 months")],
  ["finder-no-match", "/", (p) => finder(p, "As an investment", "Near Sector V", "2 BHK", "Up to ₹60 lakh", "This year or next")],
  ["assistant-start", "/", (p) => chat(p)],
  ["assistant-homes", "/", (p) => chat(p, "3bhk under 1 cr")],
  ["assistant-no-match", "/", (p) => chat(p, "bungalow in pune under 40 lakh")],
  ["assistant-agent-rera", "/", (p) => chat(p, "what is your agent rera number")],
  ["assistant-office", "/", (p) => chat(p, "where is your office")],
  ["assistant-price", "/projects/srijan-spacia", (p) => chat(p, "price kitna hai")],
  ["assistant-refuses", "/", (p) => chat(p, "10% discount and guaranteed profit")],
  ["assistant-visit", "/projects/srijan-spacia", (p) => chat(p, "book a visit")],
];

mkdirSync(out, { recursive: true });
const browser = await { chromium, webkit }[engine].launch();
const wanted = only?.split(",");
const jobs = widths.split(",").flatMap((w) => shots.filter(([name]) => !wanted || wanted.includes(name)).map((s) => ({ width: Number(w), s })));
const total = jobs.length;
const problems = [];

async function take({ width, s: [name, path, act] }) {
  const phone = width < 768;
  const page = await browser.newPage({ viewport: { width, height: phone ? 844 : width < 1100 ? 1024 : 900 }, isMobile: phone, hasTouch: width < 1100, reducedMotion: "reduce" });
  const label = `${{ 390: "phone", 1440: "desktop" }[width] ?? width}-${name}`;
  page.on("pageerror", (e) => problems.push(`${label}: ${e.message}`));
  try {
    await page.goto(base + path, { waitUntil: "load" });
    if (act) {
      await act(page);
      await page.waitForTimeout(500);
    } else {
      // Scroll slowly past every picture so all of them load. A picture that never settles must not stop the rest.
      const missing = await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          scrollTo(0, y);
          // Two drawn frames, not only a pause: a picture is asked for when the page draws it near the screen
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          await new Promise((r) => setTimeout(r, 60));
        }
        scrollTo(0, 0);
        const settle = (i) => Promise.race([i.decode().catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
        const shown = [...document.images].filter((i) => i.offsetParent && i.getBoundingClientRect().left < innerWidth);
        await Promise.all(shown.map(settle));
        return shown.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.alt || i.getAttribute("src"));
      });
      if (missing.length) problems.push(`${label}: pictures not loaded: ${missing.join(", ")}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) problems.push(`${label}: ${over}px wider than the screen`);
      await page.addStyleTag({ content: ".bottom-bar,.ask-button{display:none!important}.site-head,.page-menu{position:static!important}" });
    }
    await page.screenshot({ path: `${out}/${label}.jpg`, type: "jpeg", quality: 82, fullPage: !act });
  } catch (e) {
    problems.push(`${label}: ${String(e.message).split("\n")[0]}`);
  } finally {
    await page.close();
  }
}
// Six pages at a time, so the computer is not overloaded
await Promise.all(Array.from({ length: 6 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await take(j); }));
await browser.close();
console.log(problems.length ? problems.join("\n") : `${total} screenshots saved in ${out}, no problems`);
process.exitCode = problems.length ? 1 : 0;
