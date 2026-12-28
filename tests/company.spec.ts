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

test("home: the founder's facts and career, then five steps", async ({ page }, info) => {
  test.skip(!/(390|1440)$/.test(info.project.name));
  test.slow();
  const about = page.locator("#about");
  const steps = page.locator("#steps");
  for (const width of isPhone(page) ? [390, 320] : [1440, 1024, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(about.getByRole("heading", { level: 2 })).toHaveText("Meet Monotosh Sarkar");
    await expect(about).toContainText("Founder and Director, Sarkar Realty");
    await expect(about).toContainText("Monotosh has worked in real estate since 2012, across Kolkata and Pune. He listens first, matches homes to your budget and gives you clear information.");
    expect(await about.locator(".meet-facts li").evaluateAll((all) => all.map((li) => [...li.querySelectorAll("b, small")].map((x) => x.textContent)))).toEqual([
      ["Knows Kolkata", "New Town, Rajarhat, Madhyamgram, EM Bypass"],
      ["Knows Pune", "Kharadi, Hadapsar, Koregaon Park, Wagholi"],
      ["Helps you buy", "Family, luxury and investment homes, also from abroad"],
      ["RERA registered agent", "West Bengal and Maharashtra"],
    ]);
    await expect(about.getByRole("link", { name: /^Call/ })).toHaveAttribute("href", "tel:+918444911007");
    await expect(about.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /wa\.me\/918444911007/);
    await expect(about.getByRole("link", { name: "Read his full story" })).toHaveAttribute("href", "/about");
    await expect(about.locator("img"), "his photo only").toHaveCount(1);
    await expect(about.getByRole("heading", { level: 3 })).toHaveText("His journey");
    expect(await about.locator(".journey li").evaluateAll((all) => all.map((li) => [...li.querySelectorAll("span, b, small")].map((x) => x.textContent)))).toEqual([
      ["2012", "3B", "Started in real estate"],
      ["Next", "Square Yards", "Sales and client management"],
      ["2015", "360, Kolkata", "Until 2016"],
      ["2018", "VLJ", "Set up his own venture"],
      ["Next", "PropMart Realty", "Pune market operations"],
      ["Now", "Sarkar Realty", "Founder and Director"],
    ]);
    const dots = await about.locator(".journey li").evaluateAll((all) => all.map((li) => getComputedStyle(li, "::after").backgroundColor));
    expect(new Set(dots.slice(0, 5)), "five open dots").toEqual(new Set(["rgb(255, 255, 255)"]));
    expect(dots[5], "the last one is filled").toBe("rgb(15, 90, 60)");

    await expect(steps.getByRole("heading", { level: 2 })).toHaveText("From first call to front door");
    await expect(steps).toContainText("Five clear steps, with one person to call.");
    const seen = await page.evaluate(() => {
      const box = (el: Element) => el.getBoundingClientRect();
      const rows = (q: string) => new Set([...document.querySelectorAll(q)].map((el) => Math.round(box(el).top))).size;
      const all = [...document.querySelectorAll("#steps li")];
      const art = all.map((li) => li.querySelector(".step-art")!);
      return {
        directlyBelow: document.querySelector("#about")!.nextElementSibling?.id,
        photo: Math.round(box(document.querySelector("#about [data-founder]")!).width),
        journey: Math.round(box(document.querySelector(".journey")!).width),
        journeyRows: rows(".journey li"),
        factRows: rows(".meet-facts li"),
        stepRows: rows("#steps li"),
        words: all.map((li) => (li.querySelector("b") as HTMLElement).innerText + " / " + li.querySelector("p")!.textContent),
        circles: [...new Set(art.map((a) => `${Math.round(box(a).width)}x${Math.round(box(a).height)} ${getComputedStyle(a).backgroundColor} ${getComputedStyle(a).borderTopLeftRadius}`))],
        pictures: new Set(art.map((a) => `${Math.round(box(a.querySelector("img")!).width)}x${Math.round(box(a.querySelector("img")!).height)}`)).size,
        numbers: art.map((a) => { const n = a.querySelector("span")!; return n.checkVisibility() ? { text: n.textContent, onEdge: Math.abs((box(n).top + box(n).bottom) / 2 - box(a).bottom) < 2, clear: box(n).top - box(a.querySelector("img")!).bottom >= 0 } : null; }),
        over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    const phone = width < 768;
    const title = (n: number, t: string) => (phone ? `${n}. ${t}` : t);
    const size = phone ? 84 : width === 768 ? 112 : 132;
    expect(seen, `${width}px`).toMatchObject({
      directlyBelow: "steps",
      journeyRows: width === 1440 || phone ? 6 : 2,
      factRows: phone ? 4 : 2,
      stepRows: phone ? 5 : 1,
      words: [
        `${title(1, "Tell us what you need")} / Your area, budget and home size`,
        `${title(2, "Compare the right homes")} / Price, size and location together`,
        `${title(3, "Visit with us")} / In person or on a video call`,
        `${title(4, "Know the full cost")} / Taxes, charges and EMI`,
        `${title(5, "Move ahead with support")} / We help you compare and book`,
      ],
      circles: [`${size}x${size} rgb(221, 239, 228) 50%`],
      pictures: 1,
      numbers: [1, 2, 3, 4, 5].map((n) => (phone ? null : { text: String(n), onEdge: true, clear: true })),
      over: 0,
    });
    if (width === 1440) expect([seen.photo, seen.journey]).toEqual([260, 310]);
  }
});
