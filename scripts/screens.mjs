// Full-page screenshots: node scripts/screens.mjs <out-dir> <width,width> <browser> [path,path]
import { mkdirSync } from "node:fs";
import { chromium, webkit } from "@playwright/test";
const [out = "reports/screens", widths = "390", engine = "chromium", only] = process.argv.slice(2);
const base = process.env.BASE_URL ?? "http://localhost:3100";
const pages = only ? only.split(",") : ["/", "/projects", "/projects/srijan-spacia", "/about", "/services", "/buyers-guide", "/contact", "/privacy", "/terms", "/nope"];
mkdirSync(out, { recursive: true });
const browser = await { chromium, webkit }[engine].launch();
// Four pages at a time, so the machine is not overloaded.
const jobs = widths.split(",").flatMap((w) => pages.map((p) => ({ width: Number(w), p })));
async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { width, p } = job;
    const page = await browser.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: width < 700, hasTouch: width < 1000 });
    await page.goto(base + p, { waitUntil: "load" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      scrollTo(0, 0);
      await Promise.all([...document.images].filter((i) => i.offsetParent && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 6000); })));
      await Promise.all([...document.images].filter((i) => i.offsetParent).map((i) => i.decode().catch(() => {})));
    });
    const name = `${engine}-${width}${p.replaceAll("/", "_").replace(/_$/, "_home")}`;
    await page.screenshot({ path: `${out}/${name}-fold.png` });
    await page.addStyleTag({ content: ".bottom-bar{display:none!important}header{position:static!important}" });
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    await page.close();
  }
}
await Promise.all([1, 2, 3, 4].map(worker));
await browser.close();
