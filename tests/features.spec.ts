import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { affordable, calculateCost, convertArea, emptyCost } from "../lib/cost";
import { calculateEmi } from "../lib/emi";
import { catchWindows, enquiry, isPhone, opened, ready } from "./helpers";

const ALL = ["srijan-spacia", "dtc-good-earth", "majestique-rhythm-county", "srijan-orizon", "srijan-nirvana", "crown-at-aquaview"];
/** The projects on screen, in order. */
const homes = (page: Page, where = "main") => page.locator(`${where} article[data-home]:visible`).evaluateAll((all) => all.map((a) => (a as HTMLElement).dataset.home));
const wide = (page: Page) => page.viewportSize()!.width > 1080;
const main = () => test.skip(!/(390|1440)$/.test(test.info().project.name));

/** Holds the page's scripts back until `release` is called, like a slow phone connection. */
async function holdScripts(page: Page) {
  let release = () => {};
  const released = new Promise<void>((go) => (release = go));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  return () => release();
}

test("every search suggestion finds at least one home", async ({ page }) => {
  main();
  await page.goto("/");
  await ready(page);
  await page.getByRole("combobox", { name: "Area, project or builder" }).click();
  const all = await page.getByRole("listbox", { name: "Suggestions" }).getByRole("option").evaluateAll((o) => o.map((x) => x.firstChild!.textContent!));
  expect(all.length).toBeGreaterThan(8);
  for (const text of all) {
    await page.goto(`/projects?q=${encodeURIComponent(text)}`);
    await expect.poll(async () => (await homes(page)).length, text).toBeGreaterThan(0);
  }
});

test.describe("the banner", () => {
  test("its arrows change the project, and View home opens the one on show", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const banner = page.locator("[data-banner]");
    const count = banner.getByRole("status");
    const card = banner.locator("[data-on] .banner-card");
    await expect(banner.getByRole("heading", { level: 1 })).toHaveText("Find a home that feels right.");
    await expect(count).toHaveText("1 of 6");
    await expect(card).toContainText("Crown at Aquaview");
    const seen = [await card.getAttribute("href")];
    for (let i = 2; i <= 6; i++) {
      await banner.getByRole("button", { name: "Next project" }).click();
      await expect(count).toHaveText(`${i} of 6`);
      seen.push(await card.getAttribute("href"));
      const picture = banner.locator("[data-on] img");
      await expect.poll(() => picture.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      await expect(picture).toHaveAttribute("alt", new RegExp(`^${await card.locator("b").textContent()}: `));
    }
    expect([...seen].sort()).toEqual(ALL.map((s) => `/projects/${s}`).sort());
    await banner.getByRole("button", { name: "Next project" }).click();
    await expect(count).toHaveText("1 of 6");
    await banner.getByRole("button", { name: "Previous project" }).click();
    await expect(count).toHaveText("6 of 6");
    const href = (await card.getAttribute("href"))!;
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
  });

  test("on phones its arrows are small to the eye, 44px to a finger, and touch nothing", async ({ page }) => {
    test.skip(!isPhone(page));
    test.slow();
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      await ready(page);
      for (let i = 1; i <= 6; i++) {
        await expect(page.locator("[data-banner]").getByRole("status")).toHaveText(`${i} of 6`);
        const seen = await page.evaluate(() => {
          const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
          const buttons = [...document.querySelectorAll<HTMLElement>(".banner-arrows button")];
          const taps = buttons.map((b) => {
            const [r, area] = [b.getBoundingClientRect(), getComputedStyle(b, "::after")];
            const [w, h] = [parseFloat(area.width), parseFloat(area.height)];
            const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
            // Every corner of the area really belongs to its own button
            const own = [[-21, -21], [21, -21], [-21, 21], [21, 21]].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy)?.closest("button") === b);
            return { left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2, w, h, own };
          });
          const look = getComputedStyle(buttons[0]);
          const count = getComputedStyle(document.querySelector(".banner-arrows span")!);
          return {
            sizes: buttons.map((b) => [b.offsetWidth, b.offsetHeight, b.querySelector("svg")!.clientWidth]),
            background: look.backgroundColor.replace(/\s/g, ""),
            shadow: look.boxShadow,
            count: count.fontSize,
            taps: taps.every((t) => t.w >= 44 && t.h >= 44 && t.own),
            apart: taps[1].top - taps[0].bottom > 0,
            card: Math.min(...taps.map((t) => t.left)) - box("[data-on] .banner-card").right > 0,
            search: box(".finder").top - taps[1].bottom > 0,
            edge: innerWidth - Math.max(...taps.map((t) => t.right)) >= 0,
          };
        });
        expect(seen, `${width}px, picture ${i}`).toEqual({ sizes: [[30, 30, 14], [30, 30, 14]], background: "rgba(255,255,255,0.85)", shadow: "none", count: "12px", taps: true, apart: true, card: true, search: true, edge: true });
        await page.getByRole("button", { name: "Next project" }).click();
      }
    }
  });

  test("on phones all its words stand clear of the project card", async ({ page }) => {
    test.skip(!isPhone(page));
    for (const width of [320, 340, 350, 358, 359, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/");
      await ready(page);
      for (let i = 1; i <= 6; i++) {
        await expect(page.locator("[data-banner]").getByRole("status")).toHaveText(`${i} of 6`);
        const [words, card, search] = await page.evaluate(() => [".banner-words p", "[data-on] .banner-card", ".finder"].map((q) => document.querySelector(q)!.getBoundingClientRect()).map((r) => [r.top, r.bottom]));
        expect(card[0] - words[1], `${width}px, picture ${i}: the words`).toBeGreaterThanOrEqual(4);
        expect(search[0] - card[1], `${width}px, picture ${i}: the search`).toBeGreaterThanOrEqual(4);
        await page.getByRole("button", { name: "Next project" }).click();
      }
    }
  });

  test("it never moves by itself", async ({ page }) => {
    main();
    await page.clock.install();
    await page.goto("/");
    await page.clock.fastForward(60_000);
    await expect(page.locator("[data-banner]").getByRole("status")).toHaveText("1 of 6");
  });
});

test.describe("the search panel", () => {
  test("Buy opens the Projects page with the same text, size and budget", async ({ page }) => {
    await page.goto("/");
    const panel = page.locator("[data-finder-panel]");
    await panel.getByRole("combobox", { name: "Area, project or builder" }).fill("Srijan");
    await page.keyboard.press("Escape");
    await panel.getByLabel("Homes", { exact: true }).selectOption({ label: "3 BHK" });
    await panel.getByLabel("Budget", { exact: true }).selectOption({ label: "₹75 lakh to ₹1 crore" });
    await panel.getByRole("button", { name: "Search homes" }).click();
    await expect(page).toHaveURL(/\/projects\?q=Srijan&budget=75-100&homes=3$/);
    await expect.poll(() => homes(page)).toEqual(["srijan-spacia", "srijan-orizon"]);
    await expect(page.getByRole("status").filter({ hasText: "2 homes" })).toBeVisible();
  });

  test("text that matches nothing says so and offers Ask our team", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("combobox", { name: "Area, project or builder" }).fill("Mumbai");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/q=Mumbai/);
    const nothing = page.locator("[data-nothing]");
    await expect(nothing.getByRole("heading", { name: "No home matches all of these" })).toBeVisible();
    expect(await homes(page)).toEqual([]);
    await nothing.getByRole("button", { name: "Ask our team" }).click();
    await expect(enquiry(page).getByLabel("Message (optional)")).toHaveValue("I am looking for: “Mumbai”.");
    await enquiry(page).getByRole("button", { name: "Close" }).click();
    await nothing.getByRole("button", { name: "Clear all" }).click();
    await expect.poll(() => homes(page)).toEqual(ALL);
  });

  test("suggestions come from our own projects and work by keyboard and by hand", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const box = page.getByRole("combobox", { name: "Area, project or builder" });
    const list = page.getByRole("listbox", { name: "Suggestions" });
    await box.click();
    await expect(list.getByRole("option").first()).toBeVisible();
    for (const text of ["Srijan Spacia", "DTC Group"]) await expect(list.getByRole("option", { name: text })).toHaveCount(1);
    await box.fill("crow");
    await expect(list.getByRole("option")).toHaveCount(1);
    await page.keyboard.press("ArrowDown");
    await expect(box).toHaveAttribute("aria-activedescendant", /option-0$/);
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("Crown at Aquaview");
    await expect(list).toHaveCount(0);
    await box.fill("maje");
    await list.getByRole("option", { name: "Majestique Rhythm County" }).click();
    await expect(box).toHaveValue("Majestique Rhythm County");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/q=Majestique%20Rhythm%20County/);
    await expect.poll(() => homes(page)).toEqual(["majestique-rhythm-county"]);
  });

  test("Sell property opens the enquiry window with what was typed", async ({ page }) => {
    await page.goto("/");
    await ready(page);
    const panel = page.locator("[data-finder-panel]");
    const tab = (name: string) => panel.getByRole("tab", { name });
    // By keyboard, like any set of tabs
    await tab("Buy").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab("Sell property")).toBeFocused();
    await expect(tab("Sell property")).toHaveAttribute("aria-selected", "true");
    await panel.getByLabel("Property type").selectOption("Shop or office");
    await panel.getByLabel("City or locality").fill("Salt Lake, Kolkata");
    await panel.getByRole("button", { name: "Continue" }).click();
    const box = enquiry(page);
    await expect(box.getByRole("heading", { name: "Sell your property" })).toBeVisible();
    await expect(box.getByLabel("What do you need?")).toHaveValue("Sell a property");
    await expect(box.getByLabel("Property type")).toHaveValue("Shop or office");
    await expect(box.getByLabel("City and locality")).toHaveValue("Salt Lake, Kolkata");
    await expect(box.getByRole("button", { name: "Send enquiry" })).toBeVisible();
  });

  test("words typed before the scripts load still count", async ({ page }) => {
    main();
    const release = await holdScripts(page);
    await page.goto("/", { waitUntil: "commit" });
    await page.getByRole("combobox", { name: "Area, project or builder" }).fill("Rajpur");
    release();
    await ready(page);
    await page.locator("[data-finder-panel]").getByRole("button", { name: "Search homes" }).click();
    await expect(page).toHaveURL(/q=Rajpur/);
    await expect.poll(() => homes(page)).toEqual(["srijan-nirvana"]);
  });
});

test("the eight picture buttons lead where they say", async ({ page }) => {
  main();
  test.slow();
  const picks: [string, RegExp, string][] = [
    ["Buy a home", /\/projects$/, "Homes in Kolkata and Pune"],
    ["New projects", /\/#homes$/, "Selected homes"],
    ["Bungalows", /\/projects\?type=bungalow$/, "Homes in Kolkata and Pune"],
    ["Sell property", /\/sell$/, "Sell your property"],
    ["EMI and loan", /\/#cost$/, "Home buying tools"],
    ["Compare homes", /\/compare$/, "Compare homes"],
    ["From abroad", /\/guides\/buying-from-abroad$/, "Buying from abroad"],
    ["Buyer guides", /\/buyers-guide$/, "buyer"],
  ];
  await page.goto("/");
  await expect(page.locator(".picks a")).toHaveText(picks.map(([name]) => name));
  for (const [name, url, heading] of picks) {
    await page.goto("/");
    await ready(page);
    await page.locator(".picks").getByRole("link", { name }).click();
    await expect(page).toHaveURL(url);
    await expect(page.locator("main").getByRole("heading", { name: new RegExp(heading, "i") }).first()).toBeInViewport();
  }
});

test("selected homes: six cards, and the city buttons choose between them", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const section = page.locator("#homes");
  expect(await homes(page, "#homes")).toEqual(ALL);
  for (const card of await section.locator("article").all()) {
    const name = (await card.getByRole("heading").textContent())!;
    await expect(card.locator("img")).toHaveCount(1);
    await expect(card).toContainText(/₹[\d.]+ (lakh|crore)/);
    await expect(card.getByRole("button", { name: `Save ${name}` })).toHaveCount(1);
    await expect(card.getByRole("link", { name: new RegExp(`^View home ?: ${name}$`) })).toHaveCount(1);
    await expect(card.getByRole("button", { name: `Enquire about ${name}` })).toHaveCount(1);
  }
  const city = section.getByRole("group", { name: "City" });
  await city.getByRole("button", { name: "Pune" }).click();
  await expect(city.getByRole("button", { name: "Pune" })).toHaveAttribute("aria-pressed", "true");
  expect(await homes(page, "#homes")).toEqual(["majestique-rhythm-county"]);
  await city.getByRole("button", { name: "Kolkata" }).click();
  expect(await homes(page, "#homes")).toEqual(ALL.filter((s) => s !== "majestique-rhythm-county"));
  await city.getByRole("button", { name: "All" }).click();
  expect(await homes(page, "#homes")).toEqual(ALL);
  await section.getByRole("button", { name: "Enquire about Srijan Orizon" }).click();
  await expect(enquiry(page).getByLabel("Project or area")).toHaveValue("Srijan Orizon");
});

test("explore your way: every choice opens as many homes as it promises", async ({ page }) => {
  main();
  test.slow();
  await page.goto("/");
  await ready(page);
  const section = page.locator("#areas");
  const choices: { href: string; count: number }[] = [];
  for (const [tab, least] of [["Area", 4], ["Budget", 5], ["Bedrooms", 4], ["Builder", 4]] as const) {
    await section.getByRole("tab", { name: tab }).click();
    const panel = section.getByRole("tabpanel", { name: tab });
    await expect(panel).toBeVisible();
    await expect(section.locator("[role=tabpanel]:visible")).toHaveCount(1);
    const found = await panel.getByRole("link").evaluateAll((all) => all.map((a) => ({ href: a.getAttribute("href")!, count: Number(a.textContent!.match(/(\d+) projects?/)?.[1]) })));
    expect(found, tab).toHaveLength(least);
    choices.push(...found);
  }
  for (const { href, count } of choices) {
    await page.goto(href);
    await expect.poll(async () => (await homes(page)).length, href).toBe(count);
  }
  // The same tabs by keyboard
  await page.goto("/");
  await ready(page);
  await section.getByRole("tab", { name: "Area" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(section.getByRole("tab", { name: "Builder" })).toBeFocused();
  await expect(section.getByRole("tabpanel", { name: "Builder" })).toBeVisible();
});

test.describe("the Projects page", () => {
  /** Presses a filter: in the panel at the side, or in the full-screen list on phones and tablets. */
  async function choose(page: Page, group: string, label: string) {
    if (wide(page)) return page.locator("[data-filters]").getByRole("group", { name: group }).getByText(label, { exact: true }).click();
    const sheet = page.locator("[data-filters-sheet]");
    if (!(await sheet.isVisible())) await page.locator("[data-filters-phone]").click();
    await sheet.getByRole("group", { name: group }).getByText(label, { exact: true }).click();
  }
  const show = async (page: Page) => {
    if (!wide(page)) await page.locator("[data-filters-sheet]").getByRole("button", { name: /^Show \d+ homes?$/ }).click();
  };

  test("choices live in the address, can be shared, and can be cleared", async ({ page }) => {
    await page.goto("/projects?homes=3&utm_source=ad");
    await ready(page);
    await expect.poll(() => homes(page)).toHaveLength(6);
    await expect(page.locator("[data-filters-phone]")).toBeVisible({ visible: !wide(page) });
    if (!wide(page)) await expect(page.locator("[data-filters-phone]")).toHaveText("Filters (1)");
    await choose(page, "Area", "South Kolkata");
    await show(page);
    await expect(page).toHaveURL(/homes=3&area=south-kolkata&utm_source=ad/);
    await expect.poll(() => homes(page)).toEqual(["srijan-orizon", "srijan-nirvana"]);
    await page.reload();
    await expect.poll(() => homes(page)).toEqual(["srijan-orizon", "srijan-nirvana"]);
    await ready(page);
    if (wide(page)) await page.locator("[data-filters]").getByRole("button", { name: "Clear all" }).click();
    else {
      await page.locator("[data-filters-phone]").click();
      await page.locator("[data-filters-sheet]").getByRole("button", { name: "Clear all" }).click();
      await show(page);
    }
    await expect(page).toHaveURL(/\/projects\?utm_source=ad$/);
    await expect.poll(() => homes(page)).toEqual(ALL);
  });

  test("every filter shows the right homes", async ({ page }) => {
    main();
    test.slow();
    // Checked by hand against the prices, sizes and dates in content/projects.ts
    const cases: [string, string, string[]][] = [
      ["Budget", "Up to ₹60 lakh", ["dtc-good-earth"]],
      ["Budget", "₹60 to 75 lakh", ["dtc-good-earth", "majestique-rhythm-county"]],
      ["Budget", "₹75 lakh to ₹1 crore", ["srijan-spacia", "majestique-rhythm-county", "srijan-orizon"]],
      ["Budget", "₹1 to 1.5 crore", ["srijan-spacia", "srijan-nirvana"]],
      ["Budget", "Above ₹1.5 crore", ["crown-at-aquaview"]],
      ["Bedrooms", "2 BHK", ["dtc-good-earth", "majestique-rhythm-county"]],
      ["Bedrooms", "3 BHK", ALL],
      ["Bedrooms", "4 BHK", ["srijan-spacia", "crown-at-aquaview"]],
      ["Area", "North Kolkata", ["srijan-spacia", "dtc-good-earth"]],
      ["Area", "South Kolkata", ["srijan-orizon", "srijan-nirvana"]],
      ["Area", "Near Sector V", ["crown-at-aquaview"]],
      ["Area", "Pune", ["majestique-rhythm-county"]],
      ["Type of home", "Flat", ALL.filter((s) => s !== "srijan-nirvana")],
      ["Type of home", "Bungalow", ["srijan-nirvana"]],
    ];
    await page.goto("/projects");
    await ready(page);
    for (const [group, label, slugs] of cases) {
      await choose(page, group, label);
      await expect.poll(() => homes(page), `${group}: ${label}`).toEqual(slugs);
      await choose(page, group, label); // off again
    }
    await expect.poll(() => homes(page)).toEqual(ALL);
    // Only years that a project really has
    const place = page.locator(wide(page) ? "[data-filters]" : "[data-filters-sheet]");
    await expect(place.getByRole("group", { name: "RERA completion" }).locator("label")).toHaveText(["By 2031", "By 2032"]);
    await choose(page, "RERA completion", "By 2031");
    await expect.poll(() => homes(page)).toEqual(["srijan-orizon"]);
    await choose(page, "RERA completion", "By 2031");
    // Budget and size count together: 4 BHK at Spacia is ₹1.19 crore
    await choose(page, "Bedrooms", "4 BHK");
    await choose(page, "Budget", "₹75 lakh to ₹1 crore");
    await expect(page.locator("[data-nothing]")).toHaveCount(1);
  });

  test("sorting by price", async ({ page }) => {
    await page.goto("/projects");
    await ready(page);
    const sort = page.getByLabel("Sort by");
    await sort.selectOption({ label: "Price, low to high" });
    await expect(page).toHaveURL(/sort=low/);
    const low = ["dtc-good-earth", "majestique-rhythm-county", "srijan-spacia", "srijan-orizon", "srijan-nirvana", "crown-at-aquaview"];
    await expect.poll(() => homes(page)).toEqual(low);
    await sort.selectOption({ label: "Price, high to low" });
    await expect.poll(() => homes(page)).toEqual(low.toReversed());
    await sort.selectOption({ label: "Recommended" });
    await expect.poll(() => homes(page)).toEqual(ALL);
  });

  test("two or three homes can be compared", async ({ page }) => {
    await page.goto("/projects");
    await ready(page);
    const pick = (name: string) => page.getByRole("button", { name: `Compare ${name}` });
    const bar = page.locator("[data-compare-bar]");
    await expect(bar).toHaveCount(0);
    await pick("Srijan Spacia").click();
    await expect(bar).toContainText("1 home chosen. Add one more.");
    await expect(bar.getByRole("link", { name: "Compare" })).toHaveCount(0);
    await pick("DTC Good Earth").click();
    await pick("Srijan Orizon").click();
    await expect(pick("Crown at Aquaview"), "three is the most").toBeDisabled();
    await pick("Srijan Orizon").click();
    await expect(bar).toContainText("2 homes chosen");
    await expect(bar).toBeInViewport();
    await bar.getByRole("link", { name: "Compare" }).click();
    await expect(page).toHaveURL(/\/compare\?homes=srijan-spacia,dtc-good-earth$/);
    await expect(page.locator("[data-compare]").getByRole("columnheader")).toHaveCount(2);
  });

  test("View home, Enquire and Brochure work for all six", async ({ page }) => {
    main();
    test.slow();
    await page.goto("/projects");
    await ready(page);
    const box = enquiry(page);
    for (const slug of ALL) {
      const row = page.locator(`main article[data-home="${slug}"]`);
      const name = (await row.getByRole("heading").textContent())!;
      await row.getByRole("button", { name: `Enquire about ${name}` }).click();
      await expect(box.getByRole("heading", { name: "Enquire now" })).toBeVisible();
      await expect(box.getByLabel("Project or area")).toHaveValue(name);
      await box.getByRole("button", { name: "Close" }).click();
      await row.getByRole("button", { name: `Brochure of ${name}` }).click();
      await expect(box.getByRole("heading", { name: "Ask for the brochure" })).toBeVisible();
      await expect(box.getByLabel("Message (optional)")).toHaveValue(`Please send me the brochure of ${name}.`);
      await box.getByRole("button", { name: "Close" }).click();
      await row.getByRole("link", { name: new RegExp(`^View home ?: ${name}$`) }).click();
      await expect(page.getByRole("heading", { level: 1 })).toContainText(name);
      await page.goBack();
      await expect(row).toBeVisible();
    }
    // Every page that was opened is remembered here, newest first, three at most
    await expect(page.locator("[data-recent] li")).toHaveCount(3);
    await expect(page.locator("[data-recent] li").first()).toContainText("Crown at Aquaview");
  });

  test("a filter chosen before the scripts load still counts, and the list does not jump", async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto("/projects", { waitUntil: "commit" });
    const first = page.locator("main article").first();
    await expect(first).toBeVisible();
    // fonts.ready waits for the held scripts, so look at the fonts themselves
    await page.waitForFunction(() => document.fonts.status === "loaded");
    const bar = page.locator("[data-filters]");
    await expect(bar, "the styles are in").toBeVisible({ visible: wide(page) });
    const before = (await first.boundingBox())!.y;
    if (wide(page)) await bar.getByText("South Kolkata").click();
    release();
    if (wide(page)) {
      await expect.poll(() => homes(page)).toEqual(["srijan-orizon", "srijan-nirvana"]);
      await expect(page).toHaveURL(/area=south-kolkata/);
    } else {
      await expect(async () => {
        // The first press can open it late. A second press would land on the open window
        const sheet = page.locator("[data-filters-sheet]");
        if (!(await sheet.isVisible())) await page.locator("[data-filters-phone]").click({ timeout: 1000 });
        await expect(sheet).toBeVisible({ timeout: 500 });
      }).toPass();
    }
    expect((await first.boundingBox())!.y).toBeCloseTo(before, 0);
  });
});

test.describe("the calculators", () => {
  const tab = (page: Page, name: string) => page.locator("#tools").getByRole("tab", { name }).click();

  test("EMI sums", () => {
    // ₹50 lakh at 8.5% for 20 years is ₹43,391 a month on standard EMI tables.
    expect(Math.round(calculateEmi(5_000_000, 8.5, 20)!.monthly)).toBe(43391);
    expect(calculateEmi(1_200_000, 0, 10)).toEqual({ monthly: 10_000, total: 1_200_000, interest: 0 });
    expect(calculateEmi(0, 8, 20)).toBeNull();
  });

  test("the full cost adds up, and nothing is assumed", async ({ page }) => {
    const sum = calculateCost({ ...emptyCost, price: "10000000", gst: "5", stamp: "6", other: "400000", own: "2000000", rate: "8.5" });
    expect(sum.total).toBe(11_500_000);
    expect(sum.loan).toBe(9_500_000);
    expect(calculateCost({ ...emptyCost, price: "10000000" }).emi, "no EMI without the bank's rate").toBeNull();
    expect(calculateCost({ ...emptyCost, price: "10000000", gst: "5" }).missing).toEqual(["stamp duty and registration", "parking and other charges"]);

    await catchWindows(page);
    await page.goto("/");
    await ready(page);
    const plan = page.getByRole("form", { name: "EMI and full cost" });
    await expect(page.getByTestId("cost-total")).toHaveText("₹81,30,000");
    await expect(page.getByTestId("emi-monthly")).toHaveText("–");
    for (const name of ["Your own money, ₹", "Rate, %"]) await expect(plan.getByLabel(name), name).toHaveValue("");
    await expect(plan.getByLabel("GST, %")).toBeHidden();
    await plan.getByText("Add taxes and charges").click();
    for (const name of ["GST, %", "Stamp duty and registration, %", "Parking and other, ₹"]) await expect(plan.getByLabel(name), name).toHaveValue("");
    await plan.getByLabel("Price, ₹").fill("5000000");
    await expect(plan.getByLabel("Home"), "the price no longer belongs to a project").toHaveValue("");
    await plan.getByLabel("GST, %").fill("5");
    await plan.getByLabel("Parking and other, ₹").fill("50000");
    await expect(page.getByTestId("cost-total")).toHaveText("₹53,00,000");
    await expect(page.getByTestId("cost-missing")).toHaveText("Not included until you add them: stamp duty and registration.");
    await plan.getByLabel("Your own money, ₹").fill("300000");
    await plan.getByLabel("Rate, %").fill("8.5");
    await expect(page.getByTestId("emi-monthly")).toHaveText("₹43,391");
    await expect(plan.getByText("Estimate only.")).toBeVisible();
    await plan.getByRole("button", { name: "Check this with our team" }).click();
    const text = await opened(page);
    expect(text).toContain("https://wa.me/918444911007");
    expect(text).toContain("Total ₹53,00,000");
    expect(text).toContain("EMI about ₹43,391");
  });

  test("another home brings its own price and its own note", async ({ page }) => {
    main();
    await page.goto("/");
    await ready(page);
    const plan = page.getByRole("form", { name: "EMI and full cost" });
    await expect(page.getByTestId("cost-note")).toHaveCount(0);
    await plan.getByLabel("Home").selectOption({ label: "Crown at Aquaview, 4 BHK" });
    await expect(page.getByTestId("cost-total")).toHaveText("₹2,75,00,000");
    await expect(page.getByTestId("cost-note")).toHaveText("This price already includes GST and EDC, so leave GST empty.");
    await plan.getByLabel("Home").selectOption({ label: "Srijan Nirvana, bungalow" });
    await expect(page.getByTestId("cost-total")).toHaveText("₹1,07,00,000");
  });

  test("what can I afford", async ({ page }) => {
    // ₹45,000 a month at 8.5% for 20 years pays back about ₹51.85 lakh. With ₹15 lakh of your own: ₹66.8 lakh.
    expect(affordable(45_000, 1_500_000, 8.5, 20)).toBe(6_680_000);
    expect(affordable(10_000, 0, 0, 10)).toBe(1_200_000);
    expect(affordable(45_000, 0, 8.5, 0)).toBeNull();
    await page.goto("/");
    await ready(page);
    await tab(page, "What can I afford?");
    const form = page.getByRole("form", { name: "What can I afford?" });
    await expect(form.getByLabel("Bank's interest rate, %"), "no rate is guessed").toHaveValue("");
    await expect(form.getByRole("button", { name: "See matching homes" })).toBeDisabled();
    await form.getByLabel("Monthly EMI you can pay, ₹").fill("45000");
    await form.getByLabel("Your own money, ₹").fill("1500000");
    await form.getByLabel("Bank's interest rate, %").fill("8.5");
    await expect(page.getByTestId("afford-budget")).toHaveText("₹66.80 lakh");
    await expect(form.getByText(/Estimate only/)).toBeVisible();
    await form.getByRole("link", { name: "See matching homes" }).click();
    await expect(page).toHaveURL(/\/projects\?max=66$/);
    await expect.poll(() => homes(page)).toEqual(["dtc-good-earth"]);
  });

  test("the area converter", async ({ page }) => {
    // 1 sq m = 10.7639 sq ft, 1 sq yd = 9, 1 katha in West Bengal = 720, 1 acre = 43,560
    expect(convertArea(1, 43_560).map((u) => u.value)).toEqual(["43,560", "4,046.86", "4,840", "60.5"]);
    await page.goto("/");
    await ready(page);
    await tab(page, "Area converter");
    const form = page.getByRole("form", { name: "Area converter" });
    const result = page.getByTestId("converted");
    await expect(result).toContainText("92.9");
    await form.getByLabel("Area", { exact: true }).fill("2");
    await form.getByLabel("Unit").selectOption({ label: "Katha (West Bengal)" });
    await expect(result.locator("div").filter({ hasText: "quare feet" })).toContainText("1,440");
    await expect(form.getByText(/720 sq ft, as used in West Bengal/)).toBeVisible();
  });

  test("links from other pages open the right tool", async ({ page }) => {
    main();
    for (const [hash, name] of [["cost", "EMI and full cost"], ["afford", "What can I afford?"], ["converter", "Area converter"]]) {
      await page.goto("/about");
      await page.goto(`/#${hash}`);
      await expect(page.getByRole("form", { name })).toBeVisible();
      await expect(page.locator("#tools").getByRole("heading", { name: "Home buying tools" })).toBeInViewport();
    }
  });

  test("figures typed before the scripts load still count", async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto("/", { waitUntil: "commit" });
    const plan = page.getByRole("form", { name: "EMI and full cost" });
    await plan.getByLabel("Home").selectOption({ label: "Crown at Aquaview, 4 BHK" });
    await plan.getByText("Add taxes and charges").click();
    await plan.getByLabel("GST, %").fill("5");
    await plan.getByLabel("Parking and other, ₹").fill("100000");
    release();
    await expect(page.getByTestId("cost-total")).toHaveText("₹2,89,75,000");
    await expect(plan.getByLabel("Price, ₹")).toHaveValue("2,75,00,000");
  });

  test("a price typed before the scripts load is the one in the total", async ({ page }) => {
    const release = await holdScripts(page);
    await page.goto("/", { waitUntil: "commit" });
    const plan = page.getByRole("form", { name: "EMI and full cost" });
    await plan.getByLabel("Price, ₹").fill("5000000");
    release();
    await expect(page.getByTestId("cost-total")).toHaveText("₹50,00,000");
    await expect(plan.getByLabel("Home")).toHaveValue("");
  });
});

test("the heart saves a home, and the saved homes page shows, compares and shares them", async ({ page }) => {
  await catchWindows(page);
  await page.goto("/saved");
  await expect(page.getByRole("heading", { name: "No saved homes yet" })).toBeVisible();
  await page.goto("/");
  await ready(page);
  const heart = (name: string) => page.locator("#homes").getByRole("button", { name: `Save ${name}` });
  for (const name of ["Srijan Spacia", "DTC Good Earth", "Srijan Orizon"]) {
    await heart(name).click();
    await expect(heart(name)).toHaveAttribute("aria-pressed", "true");
  }
  await expect(page, "the heart must not open the home").toHaveURL(/\/$/);
  if (isPhone(page)) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.locator("#site-menu summary", { hasText: "Tools" }).click();
    await page.locator("#site-menu").getByRole("link", { name: "Saved homes" }).click();
  } else await page.getByRole("link", { name: "Saved homes, 3" }).click();
  await expect(page).toHaveURL(/\/saved$/);
  await expect.poll(() => homes(page)).toEqual(["srijan-orizon", "dtc-good-earth", "srijan-spacia"]);
  await page.reload();
  await expect.poll(() => homes(page), "kept in this browser").toHaveLength(3);
  await ready(page);
  await page.getByRole("button", { name: "Save Srijan Orizon" }).click();
  await expect.poll(() => homes(page)).toEqual(["dtc-good-earth", "srijan-spacia"]);
  await page.locator("main").getByRole("button", { name: "Share on WhatsApp" }).click();
  expect(await opened(page)).toContain("/compare?homes=dtc-good-earth,srijan-spacia");
  await page.getByRole("link", { name: "Compare these" }).click();
  await expect(page).toHaveURL(/\/compare\?homes=dtc-good-earth,srijan-spacia$/);
  await expect(page.locator("[data-compare]").getByRole("columnheader")).toHaveCount(2);
});

test("compare up to three and share the comparison", async ({ page }) => {
  await catchWindows(page);
  await page.goto("/compare?homes=srijan-spacia,dtc-good-earth,srijan-orizon");
  await ready(page);
  const table = page.locator("[data-compare]");
  await expect(table.getByRole("columnheader")).toHaveCount(3);
  const picker = page.getByRole("group", { name: "Choose up to three homes" });
  await expect(picker.getByRole("button", { name: /Crown at Aquaview/ }), "three is the most").toBeDisabled();
  await picker.getByRole("button", { name: /Srijan Orizon/ }).click();
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  await expect(page).toHaveURL(/homes=srijan-spacia,dtc-good-earth/);
  await page.getByRole("button", { name: "Share on WhatsApp" }).click();
  const text = await opened(page);
  expect(text).toContain("Srijan Spacia, Madhyamgram, Kolkata. 3 and 4 BHK flats. From ₹81.30 lakh (other charges extra)");
  expect(text).toContain("/compare?homes=srijan-spacia,dtc-good-earth");
  // The shared link opens the same comparison for someone else
  await page.goto("/compare?homes=crown-at-aquaview,srijan-nirvana");
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  await expect(table).toContainText("Crown at Aquaview");
  await expect(table.getByRole("link", { name: "Ask for the latest date" }).first()).toBeVisible();
});

test("the home finder says so when nothing matches, and offers help", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  await page.locator("#services").getByRole("button", { name: "Find my home" }).click();
  const finder = page.locator("[data-finder]");
  for (const name of ["To live in", "Near Sector V", "2 BHK", "Up to ₹60 lakh", "Just looking for now"]) await finder.getByRole("button", { name }).click();
  await expect(finder.getByRole("heading", { name: "No home here matches all of that" })).toBeVisible();
  await expect(finder.locator("[data-result]")).toHaveCount(2);
  await expect(finder.getByText(/not near Sector V|above your budget|not 2 BHK/).first()).toBeVisible();
  if (/chromium-(390|1440)/.test(test.info().project.name)) {
    const axe = await new AxeBuilder({ page }).include("[data-finder]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((x) => x.target).join(" | ")}`)).toEqual([]);
  }
  await finder.getByRole("button", { name: "Ask Sara" }).click();
  await expect(page.locator("[data-assistant]")).toBeVisible();
  await expect(page.locator("[data-assistant]").getByText(/You asked for: 2 BHK, Near Sector V/)).toBeVisible();
});

test("the finder's visit button opens the enquiry window for that home", async ({ page }) => {
  main();
  await page.goto("/");
  await ready(page);
  await page.locator("#services").getByRole("button", { name: "Find my home" }).click();
  const finder = page.locator("[data-finder]");
  for (const name of ["To live in", "South Kolkata", "Bungalow", "₹1 to 1.5 crore", "Within 3 months"]) await finder.getByRole("button", { name }).click();
  await finder.locator('[data-result="srijan-nirvana"]').getByRole("button", { name: "Book a visit" }).click();
  const box = enquiry(page);
  await expect(box.getByLabel("What do you need?")).toHaveValue("Site visit");
  await expect(box.getByLabel("Project or area")).toHaveValue("Srijan Nirvana");
  await expect(box.getByLabel("Budget"), "her answers are kept").toHaveValue("₹1 to 1.5 crore");
});

test("all five services are in view and lead somewhere", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const section = page.locator("#services");
  await expect(section.getByRole("listitem")).toHaveCount(5);
  await expect(section.getByRole("link", { name: "View homes" })).toHaveAttribute("href", "/projects?budget=150");
  await section.getByRole("button", { name: "Book a call" }).click();
  await expect(enquiry(page).getByLabel("What do you need?")).toHaveValue("Video call");
  await enquiry(page).getByRole("button", { name: "Close" }).click();
  await section.getByRole("button", { name: "Discuss my plan" }).click();
  await expect(enquiry(page).getByLabel("What do you need?")).toHaveValue("Call back");
  await expect(enquiry(page).getByLabel("Message (optional)")).toHaveValue("I would like to discuss a property investment.");
});

test("menus: six on every page, one open at a time, closed by a click outside or Escape", async ({ page }) => {
  await page.goto("/");
  await ready(page);
  const nav = page.locator("#site-menu");
  const button = page.getByRole("button", { name: "Menu", exact: true });
  await expect(button).toBeVisible({ visible: !wide(page) });
  if (!wide(page)) await button.click();
  await expect(nav).toBeVisible();
  await expect(nav.locator("summary")).toHaveText(["Buy", "Areas", "Sell", "Tools", "Guides", "About"]);
  for (const name of ["Buy", "Areas", "Sell", "Tools", "Guides", "About"]) {
    await nav.locator("summary", { hasText: name }).click();
    await expect(nav.locator("details[open] summary")).toHaveText([name]);
    await expect(nav.locator("details[open] a").first()).toBeVisible();
  }
  await page.keyboard.press("Escape");
  if (wide(page)) {
    await expect(nav.locator("details[open]")).toHaveCount(0);
    await nav.locator("summary", { hasText: "Areas" }).click();
    // Beside the open menu, not under it
    await page.mouse.click(12, page.viewportSize()!.height - 12);
    await expect(nav.locator("details[open]")).toHaveCount(0);
  } else {
    await expect(nav).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
  }
  await nav.locator("summary", { hasText: "Areas" }).click();
  await nav.getByRole("link", { name: "Near Sector V" }).click();
  await expect(page).toHaveURL(/\/areas\/sector-v$/);
  await expect(nav.locator("details[open]")).toHaveCount(0);
  if (!wide(page)) await expect(nav).toBeHidden();
  expect(isPhone(page) ? await page.locator(".bottom-bar").isVisible() : true).toBe(true);
});

test("checklist ticks are kept and go into the WhatsApp message", async ({ page }) => {
  await page.goto("/buyers-guide");
  await page.getByText("Parking charges").click();
  await page.getByText("Track record").click();
  await expect(page.getByText("2 of 42 checked")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Parking charges")).toBeChecked();
  const href = await page.getByRole("link", { name: "Send my checklist on WhatsApp" }).getAttribute("href");
  expect(decodeURIComponent(href!)).toContain("Work out your complete budget: 1 of 7 done");
});

test("WhatsApp links carry the project name", async ({ page }) => {
  await page.goto("/projects/srijan-nirvana");
  const hrefs = await page.locator("main a[href*='wa.me'], .bottom-bar a[href*='wa.me']").evaluateAll((els) => els.map((e) => decodeURIComponent((e as HTMLAnchorElement).href)));
  expect(hrefs.length).toBeGreaterThan(1);
  for (const h of hrefs) expect(h).toMatch(/^https:\/\/wa\.me\/918444911007\?text=.*Srijan Nirvana/);
});

test("a button pressed before the scripts load still opens its window", async ({ page }) => {
  const release = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await page.locator("#services").getByRole("button", { name: "Find my home" }).click();
  release();
  await expect(page.locator("[data-finder]")).toBeVisible();
});
