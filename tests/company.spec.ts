import { expect, test, type Locator, type Page } from "@playwright/test";
import { guides } from "../content/guides";
import { projects } from "../content/projects";
import { isPhone } from "./helpers";

// Written out here once more on purpose: a slip in content/company.ts must not pass unseen.
const WB = "WBRERA/A/SOU/2025/000652";
const MH = "A031262606476";
const WB_NOTE = "Registered to Monotosh Sarkar. Valid until 9 March 2030.";
const MH_NOTE = "Registered to Sarkar Realtor Monotosh Sarkar. Valid until 17 December 2031.";
const ADDRESS = "P97 Kanungo Park, Kolkata 700084, West Bengal";
const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;
const PAGES = ["/", "/projects", ...projects.map((p) => `/projects/${p.slug}`), "/compare", "/services", "/buyers-guide", "/about", "/contact", "/privacy", "/terms", "/sell", "/saved", "/areas/north-kolkata", "/areas/pune", ...guides.map((g) => `/guides/${g.slug}`)];

const text = async (l: Locator) => (await l.evaluate((el) => el.textContent ?? "")).replace(/[\u200b\u2060]/g, "").replace(/\s+/g, " ");
/** All words of the page, without its scripts. */
const words = (page: Page) =>
  page.evaluate(() => {
    const body = document.body.cloneNode(true) as HTMLElement;
    for (const el of body.querySelectorAll("script, style, template")) el.remove();
    return body.textContent!.replace(/[\u200b\u2060]/g, "").replace(/\s+/g, " ");
  });
/** Everything on the page that looks like one of our numbers or our address. */
const agents = (t: string) => [...t.matchAll(/WBRERA\/A\/\S{0,20}?\d{6}|\bA\d{8,}/g)].map((m) => m[0]);

test("both agent numbers and the office address are exact on every page", async ({ page }, info) => {
  test.skip(!/(390|1440)$/.test(info.project.name));
  test.slow();
  for (const path of PAGES) {
    await page.goto(path);
    const footer = await text(page.getByRole("contentinfo"));
    expect(footer, path).toContain(`Agent RERA, West Bengal: ${WB}`);
    expect(footer, path).toContain(`Agent RERA, Maharashtra: ${MH}`);
    expect(footer, path).toContain(ADDRESS);
    await expect(page.getByRole("contentinfo").getByRole("link", { name: ADDRESS })).toHaveAttribute("href", MAP);
    const all = await words(page);
    for (const number of agents(all)) expect([WB, MH], path).toContain(number);
    for (const [place] of all.matchAll(/P-?\s?97\b.{0,45}|.{0,20}Kanungo.{0,45}/gi)) expect(place, path).toContain(ADDRESS);
    const agent = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent!)).find((x) => x["@type"] === "RealEstateAgent"));
    expect(agent.address, path).toEqual({ "@type": "PostalAddress", streetAddress: "P97 Kanungo Park", addressLocality: "Kolkata", postalCode: "700084", addressRegion: "West Bengal", addressCountry: "IN" });
    expect(agent.hasMap, path).toBe(MAP);
    expect(JSON.stringify(agent), "no office hours are made up").not.toMatch(/openingHours/);
  }
});

test("Contact, About and Terms name the holder and the last day", async ({ page }) => {
  for (const path of ["/contact", "/about", "/terms"]) {
    await page.goto(path);
    const main = await text(page.locator("main [data-agent-rera]"));
    expect(main, path).toBe(`Agent RERA, West Bengal${WB}${WB_NOTE}Agent RERA, Maharashtra${MH}${MH_NOTE}`);
  }
  for (const path of ["/contact", "/terms", "/privacy"]) {
    await page.goto(path);
    expect(await text(page.locator("main [data-office]")), path).toBe(`${ADDRESS}Open in Google Maps`);
    await expect(page.locator("main [data-office] a")).toHaveAttribute("href", MAP);
  }
});

test("a project page keeps its own registration and ours apart", async ({ page }) => {
  for (const p of projects) {
    await page.goto(`/projects/${p.slug}`);
    const theirs = page.locator("[data-project-rera]");
    const ours = page.locator("[data-our-rera]");
    await expect(theirs.getByText("Project registration", { exact: true })).toBeVisible();
    await expect(ours.getByText("Our agent registration", { exact: true })).toBeVisible();
    const [right, wrong] = p.slug === "majestique-rhythm-county" ? [MH, WB] : [WB, MH];
    expect(await text(ours), p.slug).toContain(right);
    expect(await text(ours), p.slug).not.toContain(wrong);
    expect(await text(ours), p.slug).toContain(right === MH ? MH_NOTE : WB_NOTE);
    for (const r of p.rera) expect(await text(theirs), p.slug).toContain(r.number);
    expect(agents(await text(theirs)), p.slug).toEqual([]);
    const [a, b] = [(await theirs.boundingBox())!, (await ours.boundingBox())!];
    if (isPhone(page)) expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
    else expect(b.x, "side by side").toBeGreaterThanOrEqual(a.x + a.width);
  }
});

test("the founder photo stands in a doorway, first on phones", async ({ page }) => {
  for (const [path, heading] of [["/", "Meet Monotosh Sarkar"], ["/about", "Monotosh Sarkar"]]) {
    await page.goto(path);
    const frame = page.locator("main [data-founder]");
    const photo = frame.getByRole("img", { name: "Monotosh Sarkar, Founder and Director of Sarkar Realty", exact: true });
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    const seen = await photo.evaluate((i: HTMLImageElement) => {
      const arch = i.closest("[data-founder]")!;
      return { width: i.clientWidth, height: i.clientHeight, dark: Boolean(i.closest(".on-green, .bg-banyan")), arch: parseFloat(getComputedStyle(arch).borderTopLeftRadius) > 100, tall: arch.clientHeight / arch.clientWidth, filter: getComputedStyle(i).filter, fit: getComputedStyle(i).objectFit, top: getComputedStyle(i).objectPosition, shown: (i.clientWidth / i.clientHeight) / (1005 / 1280) };
    });
    expect(seen.width, "never larger than the photograph").toBeLessThanOrEqual(1005);
    // The doorway is a little wider than the photograph. It is never stretched: a strip at the very bottom is not shown.
    expect(seen).toMatchObject({ dark: false, arch: true, filter: "none", fit: "cover", top: "50% 0px" });
    expect(seen.shown, "at least nine tenths of the photograph").toBeLessThan(1.12);
    expect(seen.shown).toBeGreaterThanOrEqual(1);
    expect(seen.tall).toBeGreaterThan(1.1);
    const [a, b] = [(await frame.boundingBox())!, (await page.locator("main").getByRole("heading", { name: heading, exact: true }).boundingBox())!];
    if (isPhone(page)) expect(b.y).toBeGreaterThan(a.y + a.height);
    else expect(b.x).toBeGreaterThan(a.x + a.width);
  }
  // Sara has her own face
  await page.goto("/");
  expect(await page.locator('.ask-button img, .bottom-bar img').evaluateAll((all) => all.every((i) => /\/sara\//.test((i as HTMLImageElement).src)))).toBe(true);
});
