import { expect, test, type Page } from "@playwright/test";
import { areas } from "../content/areas";
import { reraSites } from "../content/company";
import { guides } from "../content/guides";
import { projects } from "../content/projects";
import { enquiry, ready } from "./helpers";

// Clicks every link and button on every page, as a visitor would, and checks that the right thing happened.
const SAVED = "/saved?with-homes";
const pages = [
  "/",
  "/projects",
  "/projects?q=nothing-like-this",
  ...projects.map((p) => `/projects/${p.slug}`),
  "/compare?homes=srijan-spacia,dtc-good-earth",
  "/saved",
  SAVED,
  "/sell",
  ...areas.map((a) => `/areas/${a.id}`),
  ...guides.map((g) => `/guides/${g.slug}`),
  "/about",
  "/services",
  "/buyers-guide",
  "/contact",
  "/privacy",
  "/terms",
  "/nope",
];
const both = () => test.skip(!["chromium-390", "chromium-1440"].includes(test.info().project.name));

/** The only places outside of this website that a link may lead to. */
const outside = new Set([...Object.values(reraSites).map((s) => s.url), ...projects.map((p) => p.website), ...guides.flatMap((g) => g.sources.map((s) => s.url))]);
function allowed(href: string) {
  if (href === "tel:+918444911007") return true;
  // With the number: to our team. Without one: the visitor chooses who gets it.
  if (/^https:\/\/wa\.me\/(918444911007)?\?text=.{20,}/.test(href)) return true;
  if (/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=.{10,}/.test(href)) return true;
  return outside.has(href);
}

const CLICKABLE = "a[href], button, summary, [role=option], label:has(input[type=checkbox])";

interface Watch {
  changes: number;
  opened: string[];
}
/** Counts what changes on the page after a click, and keeps the visitor on it when a link leads to another website. */
async function prepare(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { watch: Watch };
    w.watch = { changes: 0, opened: [] };
    window.open = (url) => (w.watch.opened.push(String(url)), null);
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    // Registered first, so it also sees clicks on links that the router handles itself
    addEventListener("click", (e) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (a && a.origin !== location.origin) {
        e.preventDefault();
        w.watch.opened.push(a.getAttribute("href")!);
      }
    });
    document.addEventListener("DOMContentLoaded", () => {
      new MutationObserver((list) => {
        // "Ask Sara" moves by itself after every click
        w.watch.changes += list.filter((m) => !(m.target instanceof Element ? m.target : m.target.parentElement)?.closest(".ask-button")).length;
      }).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
    });
  });
  await page.route(/google\.com\/maps/, (r) => r.fulfill({ contentType: "text/html", body: "map" }));
  await page.route("**/api/lead", (r) => r.fulfill({ status: 503, json: { ok: false } }));
}
function listen(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`error: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/404|503/.test(m.text()) && problems.push(`console: ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(test.info().project.use.baseURL!) && !/\/nope|\/api\/lead/.test(r.url()) && problems.push(`${r.status()} ${r.url()}`));
  return problems;
}
async function open(page: Page, path: string) {
  // Every click starts from the same page: nothing saved, nothing opened before
  if (page.url().startsWith("http")) await page.evaluate(() => (localStorage.clear(), sessionStorage.clear()));
  if (path === SAVED) {
    if (!page.url().startsWith("http")) await page.goto("/saved");
    await page.evaluate(() => localStorage.setItem("sr-saved", JSON.stringify(["srijan-spacia", "dtc-good-earth"])));
  }
  await page.goto(path === SAVED ? "/saved" : path);
  await ready(page);
}

/** Opens the closed part of the page that something stands in: a tab, or a question. */
async function reveal(page: Page, at: number, where: string) {
  const inside = await page.locator(where).evaluate((root, [i, css]) => {
    const el = root.querySelectorAll<HTMLElement>(css as string)[i as number];
    const panel = el.closest<HTMLElement>("[role=tabpanel][hidden]");
    const details = el.parentElement!.closest("details:not([open])");
    if (panel) return { tab: panel.getAttribute("aria-labelledby")! };
    if (details && el.closest("summary")?.parentElement !== details) return { details: [...document.querySelectorAll("details")].indexOf(details as HTMLDetailsElement) };
    return null;
  }, [at, CLICKABLE] as const);
  if (inside?.tab) await page.locator(`[id="${inside.tab}"]`).click();
  if (inside?.details !== undefined) await page.locator("details").nth(inside.details).locator("summary").first().click();
}

for (const path of pages) {
  test(`every link and button works: ${path}`, async ({ page }) => {
    both();
    test.setTimeout(240_000);
    await prepare(page);
    const problems = listen(page);
    await open(page, path);
    const total = await page.locator("main").locator(CLICKABLE).count();
    // Everything that can be seen and used when the page opens must be clicked, and what tabs and closed parts hold comes on top
    const atFirst = await page.locator("main").locator(CLICKABLE).evaluateAll((all) => all.filter((e) => e.checkVisibility({ visibilityProperty: true }) && !(e as HTMLButtonElement).disabled).length);
    expect(atFirst).toBeGreaterThan(0);
    const wrong: string[] = [];
    let clicked = 0;
    let fresh = true;
    for (let i = 0; i < total; i++) {
      if (!fresh) await open(page, path);
      fresh = false;
      const el = page.locator("main").locator(CLICKABLE).nth(i);
      const about = await el.evaluate((e) => {
        const a = e as HTMLAnchorElement;
        const text = (e.getAttribute("aria-label") ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
        return {
          tag: e.tagName,
          text: text.slice(0, 60) || (e.querySelector("img[alt]")?.getAttribute("alt") ?? ""),
          href: a.getAttribute("href"),
          target: a.target,
          rel: a.rel,
          off: (e as HTMLButtonElement).disabled === true,
          already: e.getAttribute("aria-selected") === "true" || (e.getAttribute("aria-pressed") === "true" && Boolean(e.closest(".seg"))),
        };
      });
      const name = `${path} > ${about.tag} "${about.text}" ${about.href ?? ""}`;
      if (!about.text) wrong.push(`${name}: has no name`);
      if (about.off) {
        fresh = true;
        continue;
      }
      await reveal(page, i, "main");
      // Made for the other screen size, for example the card beside a project. It is clicked in that run.
      if (!(await el.isVisible())) {
        fresh = false;
        continue;
      }
      const before = await page.evaluate(() => {
        const w = window as unknown as { watch: Watch };
        w.watch.changes = 0;
        w.watch.opened = [];
        return { url: location.href, y: scrollY };
      });
      clicked++;
      try {
        await el.click({ timeout: 5_000, ...(about.tag === "LABEL" && { position: { x: 12, y: 12 } }) });
      } catch (e) {
        wrong.push(`${name}: cannot be clicked. ${String(e).split("\n").find((l) => /intercepts|outside|stable/.test(l))?.trim() ?? String(e).split("\n")[0]}`);
        continue;
      }

      if (about.href) {
        const url = new URL(about.href, before.url);
        if (url.origin !== new URL(before.url).origin) {
          const went = await page.evaluate(() => (window as unknown as { watch: Watch }).watch.opened);
          if (went[0] !== about.href || !allowed(about.href)) wrong.push(`${name}: leads to an address that is not on the list`);
          if (/^https:/.test(about.href) && (about.target !== "_blank" || !about.rel.includes("noopener"))) wrong.push(`${name}: should open in its own tab`);
          fresh = true;
          continue;
        }
        const arrived = await expect.poll(() => page.url(), { timeout: 8_000 }).toBe(url.href).then(() => true, () => false);
        if (!arrived) {
          wrong.push(`${name}: went to ${page.url()}`);
          continue;
        }
        await expect(page.locator("h1").first()).toBeVisible();
        if (await page.getByRole("heading", { name: "We could not find that page" }).isVisible()) if (url.pathname !== "/nope") wrong.push(`${name}: that page does not exist`);
        if (url.hash) {
          const id = decodeURIComponent(url.hash.slice(1));
          const seen = await expect
            .poll(() => page.evaluate((x) => {
              if (document.querySelector("[data-enquire][open]")) return true;
              const part = document.getElementById(x);
              const box = part?.getBoundingClientRect();
              return Boolean(box && box.top < innerHeight && box.bottom >= -1 && (part!.checkVisibility() || part!.closest("section")));
            }, id), { timeout: 6_000 })
            .toBe(true)
            .then(() => true, () => false);
          if (!seen) wrong.push(`${name}: the part of the page is not in view`);
        }
        continue;
      }

      // A button: something must happen, except when it was already on
      if (about.already) {
        fresh = true;
        continue;
      }
      const effect = () =>
        page.evaluate((b) => {
          const { watch } = window as unknown as { watch: Watch };
          return watch.changes > 0 || watch.opened.length > 0 || location.href !== b.url;
        }, before);
      const did = await expect.poll(effect, { timeout: 4_000 }).toBe(true).then(() => true, () => false);
      if (!did) wrong.push(`${name}: nothing happened`);
      const went = await page.evaluate(() => (window as unknown as { watch: Watch }).watch.opened);
      for (const href of went) if (!allowed(href)) wrong.push(`${name}: opened ${href}`);
    }
    expect(wrong).toEqual([]);
    expect(problems).toEqual([]);
    expect(clicked, "everything in view was clicked").toBeGreaterThanOrEqual(atFirst);
    test.info().annotations.push({ type: "clicked", description: `${clicked} of ${total}` });
  });
}

const shell = (page: Page) => page.evaluate(() => [...document.querySelectorAll(".site-head a, .site-foot a")].map((a) => `${a.textContent!.trim()} ${a.getAttribute("href")}`));

test("the header, menus and footer are the same everywhere, and each of their links works", async ({ page }) => {
  both();
  test.setTimeout(240_000);
  await prepare(page);
  const problems = listen(page);
  await open(page, "/");
  const own = await shell(page);
  expect(own.length).toBeGreaterThan(45);
  for (const path of pages.filter((p) => p !== "/")) {
    await page.goto(path === SAVED ? "/saved" : path);
    expect(await shell(page), path).toEqual(own);
  }
  const phone = await page.getByRole("button", { name: "Menu", exact: true }).isVisible();
  const links = await page.locator("#site-menu a").evaluateAll((all) => all.map((a) => ({ href: a.getAttribute("href")!, text: a.textContent!, menu: a.closest("details")!.querySelector("summary")!.textContent! })));
  expect(links.length).toBeGreaterThan(30);
  for (const { href, text, menu } of links) {
    await open(page, "/terms");
    if (phone) await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.locator("#site-menu summary", { hasText: menu }).click();
    await page.locator(`#site-menu a[href="${href}"]`).filter({ hasText: text }).click();
    await expect(page, `${menu} > ${text}`).toHaveURL(href);
    await expect(page.locator("h1"), `${menu} > ${text}`).toBeVisible();
    await expect(page.locator("#site-menu details[open]"), "the menu closes").toHaveCount(0);
    const hash = href.split("#")[1];
    if (hash) await expect.poll(() => page.evaluate((id) => { const r = document.getElementById(id)?.getBoundingClientRect(); return Boolean(r && r.top < innerHeight && r.bottom > 0); }, hash), `${menu} > ${text}`).toBe(true);
    // A filtered list must really be filtered, and never empty
    if (href.startsWith("/projects?")) await expect.poll(() => page.locator("main article[data-home]:visible").count(), `${menu} > ${text}`).toBeGreaterThan(0);
  }
  for (const href of await page.locator(".site-foot a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) {
    if (!href.startsWith("/")) {
      expect(allowed(href), href).toBe(true);
      continue;
    }
    await open(page, "/contact");
    await page.locator(`.site-foot a[href="${href}"]`).click();
    await expect(page, `footer ${href}`).toHaveURL(href);
    await expect(page.locator("h1")).toBeVisible();
  }
  await open(page, "/terms");
  await page.locator("header .site-logo").click();
  await expect(page).toHaveURL("/");
  expect(problems).toEqual([]);
});

test("the bottom bar on phones: call, WhatsApp and a visit, with Sara above it", async ({ page }) => {
  test.skip(!test.info().project.name.endsWith("390"));
  await prepare(page);
  const bar = page.locator(".bottom-bar");
  for (const [path, project] of [["/", ""], ["/services", ""], ["/projects/srijan-spacia", "Srijan Spacia"]]) {
    await open(page, path);
    await expect(bar.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+918444911007");
    expect(decodeURIComponent((await bar.getByRole("link", { name: "WhatsApp" }).getAttribute("href"))!)).toContain(project || "Hello Sarkar Realty");
    await page.getByRole("button", { name: "Ask Sara", exact: true }).click();
    await expect(page.locator("[data-assistant]")).toBeVisible();
    await page.locator("[data-assistant]").getByRole("button", { name: "Close" }).click();
    await bar.getByText("Book visit").click();
    if (project) {
      await expect(enquiry(page).getByLabel("What do you need?")).toHaveValue("Site visit");
      await expect(enquiry(page).getByLabel("Project or area")).toHaveValue(project);
    } else {
      await expect(page).toHaveURL(path === "/" ? /\/#visit$/ : /\/contact#visit$/);
      await expect(page.getByRole("form", { name: "Send my request" })).toBeInViewport();
    }
  }
});

test("every button inside the finder and the enquiry window works", async ({ page }) => {
  both();
  test.slow();
  await prepare(page);
  const problems = listen(page);
  const finder = page.locator("[data-finder]");
  const results = async () => {
    await open(page, "/");
    await page.locator("#services").getByRole("button", { name: "Find my home" }).click();
    for (const name of ["To live in", "any area", "3 BHK", "₹75 lakh to ₹1 crore", "Within 3 months"]) await finder.getByRole("button", { name }).click();
    await expect(finder.locator("[data-result]")).toHaveCount(2);
  };
  await results();
  await finder.getByRole("button", { name: "Back" }).click();
  await expect(finder.getByRole("heading", { name: "When do you want to buy?" })).toBeVisible();
  await finder.getByRole("button", { name: "Within 3 months" }).click();
  await finder.getByRole("button", { name: "Save Srijan Spacia" }).click();
  await expect(finder.getByRole("button", { name: "Save Srijan Spacia" })).toHaveAttribute("aria-pressed", "true");
  await finder.getByRole("button", { name: "Share on WhatsApp" }).click();
  expect(await page.evaluate(() => (window as unknown as { watch: Watch }).watch.opened[0])).toMatch(/^https:\/\/wa\.me\/\?text=Homes/);
  await finder.getByRole("link", { name: "Compare these" }).click();
  await expect(page).toHaveURL(/\/compare\?homes=[a-z-]+,[a-z-]+$/);
  await expect(finder).toHaveCount(0);
  await results();
  await finder.getByRole("button", { name: "Start again" }).click();
  await expect(finder.getByRole("heading", { name: "Is this home to live in, or an investment?" })).toBeVisible();
  await finder.getByRole("button", { name: "Close" }).click();
  await expect(finder).toHaveCount(0);

  await open(page, "/services");
  await page.locator("header").getByRole("button", { name: /^Enquire/ }).click();
  await enquiry(page).getByRole("link", { name: "privacy policy" }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(enquiry(page)).toHaveCount(0);
  expect(problems).toEqual([]);
});
