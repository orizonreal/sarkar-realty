import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { calculateCost, emptyCost } from "../lib/cost";
import { calculateEmi } from "../lib/emi";
import { catchWindows, openCosts, opened, ready } from "./helpers";

const phone = (page: Page) => page.viewportSize()!.width < 768;
const names = (page: Page) => page.locator("[data-homes] article h3").allTextContents();

test.describe("budget line", () => {
  test("starts with all six homes, one large feature first", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("budget-value")).toHaveText("Any budget");
    expect(await names(page)).toEqual(["Srijan Spacia", "DTC Good Earth", "Majestique Rhythm County", "Srijan Orizon", "Srijan Nirvana", "Crown at Aquaview"]);
    // Each one shows its picture, area, homes, price, price note, heart and link
    for (const card of await page.locator("[data-homes] article").all()) {
      await expect(card.getByRole("button", { name: /^Save / })).toHaveCount(1);
      await expect(card.getByRole("link")).toHaveCount(1);
      await expect(card).toContainText("View home");
      await expect(card).toContainText(/From (about )?₹/);
      await expect(card.locator("img")).toHaveCount(1);
    }
  });

  test("keyboard", async ({ page }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: "Your budget" });
    await slider.focus();
    await page.keyboard.press("Home");
    await expect(page.getByTestId("budget-value")).toHaveText("Up to ₹40 lakh");
    await expect(page.getByText("No project starts at or below ₹40 lakh.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Not sure? Ask Sara" })).toBeVisible();
    await expect(page.locator("#homes").getByRole("link", { name: "WhatsApp Monotosh" })).toHaveAttribute("href", /wa\.me\/918444911007\?text=.*%E2%82%B940%20lakh/);
    for (let i = 0; i < 5; i++) await page.keyboard.press("PageUp");
    await expect(slider).toHaveAttribute("aria-valuetext", "Up to ₹1 crore, 4 projects");
    expect(await names(page)).toEqual(["Srijan Orizon", "Srijan Spacia", "Majestique Rhythm County", "DTC Good Earth"]);
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("budget-value")).toHaveText("Up to ₹1.02 crore");
    await page.keyboard.press("End");
    await expect(page.getByTestId("budget-value")).toHaveText("Any budget");
    expect(await names(page)).toHaveLength(6);
  });

  test("mouse or touch drag", async ({ page, browserName }, info) => {
    await page.goto("/");
    const slider = page.locator("#budget");
    await slider.scrollIntoViewIfNeeded();
    const box = (await slider.boundingBox())!;
    const y = box.y + box.height / 2;
    const at = (t: number) => box.x + 24 + (box.width - 48) * t;
    if (phone(page) && browserName === "chromium") {
      // Real touch events. WebKit in Playwright cannot send touch moves, so it uses the mouse below.
      const cdp = await page.context().newCDPSession(page);
      const send = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
      await send("touchStart", at(0.5));
      for (const t of [0.45, 0.4, 0.35, 0.32]) await send("touchMove", at(t));
      await send("touchEnd");
    } else {
      await page.mouse.move(at(0.5), y);
      await page.mouse.down();
      await page.mouse.move(at(0.32), y, { steps: 6 });
      await page.mouse.up();
    }
    expect(await names(page), info.project.name).toEqual(["Majestique Rhythm County", "DTC Good Earth"]);
  });

  test("quick choices show only homes that start inside the range", async ({ page }) => {
    await page.goto("/");
    const value = page.getByTestId("budget-value");
    await page.getByRole("button", { name: "Under ₹75 L" }).click();
    await expect(value).toHaveText("Under ₹75 L");
    await expect(page.getByText("2 projects start under ₹75 lakh.")).toBeVisible();
    expect(await names(page)).toEqual(["DTC Good Earth", "Majestique Rhythm County"]);

    const middle = page.getByRole("button", { name: "₹75 L to ₹1.5 Cr" });
    await middle.click();
    await expect(middle).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext", "₹75 L to ₹1.5 Cr, 3 projects");
    expect(await names(page)).toEqual(["Srijan Spacia", "Srijan Orizon", "Srijan Nirvana"]);

    const top = page.getByRole("button", { name: "Above ₹1.5 Cr" });
    await top.click();
    await expect(page.getByText("1 project starts above ₹1.5 crore.")).toBeVisible();
    expect(await names(page)).toEqual(["Crown at Aquaview"]);
    // A second press on the same button shows everything again
    await top.click();
    expect(await names(page)).toHaveLength(6);

    // Moving the line shows everything up to that budget
    await middle.click();
    await page.getByRole("slider").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(middle).toHaveAttribute("aria-pressed", "false");
    await expect(value).toHaveText("Up to ₹1.47 crore");
    expect(await names(page)).toEqual(["Srijan Nirvana", "Srijan Orizon", "Srijan Spacia", "Majestique Rhythm County", "DTC Good Earth"]);
  });

  test("markers and names do not overlap", async ({ page }) => {
    await page.goto("/");
    const { width, height } = page.viewportSize()!;
    // The narrowest line of each kind too
    for (const w of [width, ...(width === 360 ? [320, 639] : width === 768 ? [640, 1023] : width === 1440 ? [1024, 1100, 1920] : [])]) {
      await page.setViewportSize({ width: w, height });
    const clashes = await page.evaluate(() => {
      const visible = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect());
      const boxes = [...visible("[data-name]"), ...visible("[data-dot]"), ...visible("[data-testid=budget-value]"), ...visible("label[for=budget]")];
      let n = 0;
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) n++; }));
      return n;
    });
    expect(clashes, `at ${w}px`).toBe(0);
    }
  });
});

test("filters live in the URL and can be shared", async ({ page }) => {
  await page.goto("/projects?homes=3&utm_source=ad");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(6);
  if (phone(page)) {
    await page.getByRole("button", { name: "Filters (1)" }).click();
    const sheet = page.getByRole("dialog");
    await sheet.getByText("South Kolkata").click();
    await expect(sheet.getByRole("button", { name: "Show 2 projects" })).toBeVisible();
    await sheet.getByRole("button", { name: "Show 2 projects" }).click();
    await expect(sheet).toBeHidden();
  } else {
    await page.locator("[data-filters]").getByText("South Kolkata").click();
  }
  await expect(page).toHaveURL(/area=south-kolkata&homes=3&utm_source=ad/);
  await expect(cards).toHaveCount(2);
  await page.reload();
  await expect(cards).toHaveCount(2);
  await page.goto("/projects?homes=bungalow&budget=0-60");
  await expect(page.getByRole("heading", { name: "No project matches all of these" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Not sure? Ask Sara" })).toBeVisible();
  await page.locator("main").getByRole("button", { name: "Clear filters" }).last().click();
  await expect(cards).toHaveCount(6);
});

test("area link from the home page opens the filtered list", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Near Sector V" }).click();
  await expect(page).toHaveURL(/\/projects\?area=sector-v/);
  await expect(page.locator("main article")).toHaveCount(1);
});

test("EMI sums", () => {
  // ₹50 lakh at 8.5% for 20 years is ₹43,391 a month on standard EMI tables.
  expect(Math.round(calculateEmi(5_000_000, 8.5, 20)!.monthly)).toBe(43391);
  expect(calculateEmi(1_200_000, 0, 10)).toEqual({ monthly: 10_000, total: 1_200_000, interest: 0 });
  expect(calculateEmi(0, 8, 20)).toBeNull();
});

test("the full cost adds up, and nothing is assumed", async ({ page }) => {
  const pct = (value: string) => ({ value, unit: "%" as const });
  const sum = calculateCost({ ...emptyCost, price: "10000000", gst: pct("5"), stamp: pct("6"), registration: { value: "100000", unit: "₹" }, parking: "400000", own: "2000000", rate: "8.5" });
  expect(sum.total).toBe(11_600_000);
  expect(sum.loan).toBe(9_600_000);
  expect(sum.missing).toEqual(["other charges"]);
  expect(calculateCost({ ...emptyCost, price: "10000000" }).emi, "no EMI without the bank's rate").toBeNull();

  await catchWindows(page);
  await page.goto("/");
  await ready(page);
  const plan = page.getByRole("form", { name: "Full cost and EMI" });
  for (const name of ["GST", "Stamp duty", "Registration", "Parking", "Other charges", "Your own money", "Interest, % a year"]) await expect(plan.getByLabel(name, { exact: true }), name).toHaveValue("");
  await expect(page.getByTestId("cost-total")).toHaveText("₹81,30,000");
  await expect(page.getByTestId("emi-monthly")).toHaveText("–");
  await openCosts(page);
  await plan.getByLabel("Price", { exact: true }).fill("5000000");
  await plan.getByLabel("GST", { exact: true }).fill("5");
  await expect(plan.getByText("₹2,50,000").first()).toBeVisible();
  await plan.getByLabel("Registration: percent or rupees").selectOption("₹");
  await plan.getByLabel("Registration", { exact: true }).fill("50000");
  await expect(page.getByTestId("cost-total")).toHaveText("₹53,00,000");
  await expect(page.getByTestId("cost-missing")).toHaveText("Not added yet: stamp duty, parking, other charges.");
  await plan.getByLabel("Your own money").fill("300000");
  await plan.getByLabel("Interest, % a year").fill("8.5");
  await expect(page.getByTestId("emi-monthly")).toHaveText("₹43,391");
  await expect(plan.getByText("Estimate only.").filter({ visible: true })).toHaveCount(1);
  await plan.getByRole("button", { name: "Check this with Monotosh" }).click();
  expect(await opened(page)).toContain("Total ₹53,00,000");
});

test("phones: home, price and total come first, then charges and loan open on request", async ({ page }) => {
  test.skip(!phone(page));
  await page.goto("/");
  await ready(page);
  const plan = page.getByRole("form", { name: "Full cost and EMI" });
  let last = 0;
  for (const part of [plan.getByLabel("Home", { exact: true }), plan.getByLabel("Price", { exact: true }), page.getByTestId("cost-total"), plan.getByRole("button", { name: "Add charges" }), plan.getByRole("button", { name: "Add loan" })]) {
    const { y } = (await part.boundingBox())!;
    expect(y).toBeGreaterThan(last);
    last = y;
  }
  await expect(plan.getByLabel("GST", { exact: true })).toBeHidden();
  await expect(plan.getByLabel("Your own money")).toBeHidden();
  await plan.getByRole("button", { name: "Add charges" }).click();
  await plan.getByLabel("Parking", { exact: true }).fill("100000");
  await expect(plan.getByText("Total now ₹82,30,000")).toBeVisible();
  await expect(plan.getByLabel("Your own money"), "one part at a time").toBeHidden();
  // Closed again, what was added still counts and is listed
  await plan.getByRole("button", { name: "Hide charges" }).click();
  await expect(plan.getByLabel("Parking", { exact: true })).toBeHidden();
  await expect(page.getByTestId("cost-total")).toHaveText("₹82,30,000");
  await expect(plan.getByRole("button", { name: "Change charges" })).toHaveAttribute("aria-expanded", "false");
  await plan.getByRole("button", { name: "Add loan" }).click();
  await plan.getByLabel("Interest, % a year").fill("8.5");
  await expect(page.getByTestId("emi-monthly")).toBeVisible();
  await expect(page.getByTestId("emi-monthly")).toHaveText(/^₹\d/);
});

test("save homes, compare up to three and share the shortlist", async ({ page }) => {
  await catchWindows(page);
  await page.goto("/");
  const save = (name: string) => page.locator("#homes").getByRole("button", { name: `Save ${name}` });
  for (const name of ["Srijan Spacia", "DTC Good Earth", "Srijan Orizon"]) await save(name).click();
  await expect(save("Srijan Orizon")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Saved homes, 3" }).click();
  await expect(page).toHaveURL(/\/compare$/);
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
  await page.evaluate(() => localStorage.clear());
  await page.goto("/compare?homes=crown-at-aquaview,srijan-nirvana");
  await expect(table.getByRole("columnheader")).toHaveCount(2);
  await expect(table).toContainText("Crown at Aquaview");
  await expect(table.getByRole("link", { name: "Ask for the latest date" }).first()).toBeVisible();
});

test("the home page links to the Madhyamgram comparison", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Compare the two Madhyamgram projects" }).click();
  await expect(page.locator("[data-compare]").getByRole("columnheader")).toHaveCount(2);
});

test("the search bar opens the finder with the answer", async ({ page }) => {
  test.skip(phone(page));
  await page.goto("/");
  await page.getByLabel("Area", { exact: true }).selectOption("south-kolkata");
  await page.getByLabel("Homes", { exact: true }).selectOption("bungalow");
  await page.getByRole("form", { name: "Find a home" }).getByRole("button", { name: "Find my home" }).click();
  const finder = page.getByRole("dialog", { name: "This home fits best" });
  await expect(finder.getByRole("heading", { name: "Srijan Nirvana" })).toBeVisible();
  await expect(finder).toContainText("It is in the area you chose: Rajpur, Kolkata.");
  await page.keyboard.press("Escape");
  await expect(finder).toBeHidden();
});

test("the home finder says so when nothing matches, and offers help", async ({ page }) => {
  await page.goto("/projects");
  await page.evaluate(() => sessionStorage.setItem("sr-needs", JSON.stringify({ area: "sector-v", homes: "2", budget: { from: 0, to: 6000000, label: "Up to ₹60 lakh" } })));
  await page.goto("/");
  await page.locator('[data-panel="everyday"]').getByRole("link", { name: "Find my home" }).click();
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

test("service panels move with the arrows and lead somewhere", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("[data-services]");
  const strip = section.getByRole("list");
  await expect(section.locator("[data-panel]")).toHaveCount(5);
  await expect(section.getByRole("button", { name: "Previous" })).toBeDisabled();
  for (let i = 0; i < 4 && (await section.getByRole("button", { name: "Next" }).isEnabled()); i++) {
    const before = await strip.evaluate((el) => el.scrollLeft);
    await section.getByRole("button", { name: "Next" }).click();
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before + 50);
    await page.waitForTimeout(450);
  }
  await expect(section.getByRole("button", { name: "Next" })).toBeDisabled();
  await expect(section.getByText("Returns are not guaranteed.")).toBeVisible();
  await expect(section.getByRole("link", { name: "Discuss my plan" })).toHaveAttribute("href", /wa\.me/);
  await expect(section.getByRole("link", { name: "View premium homes" })).toHaveAttribute("href", "/projects?budget=150");
});

test("figures typed before the scripts load still count", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((go) => (release = go));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const plan = page.getByRole("form", { name: "Full cost and EMI" });
  await plan.getByLabel("Home", { exact: true }).selectOption("crown-at-aquaview:4");
  await openCosts(page);
  const charges = async () => {
    await plan.getByLabel("GST", { exact: true }).fill("5");
    await plan.getByLabel("Parking", { exact: true }).fill("100000");
  };
  // On phones the charges open as soon as the page has started, because the button was already pressed
  if (!phone(page)) await charges();
  release();
  if (phone(page)) await charges();
  await expect(page.getByTestId("cost-total")).toHaveText("₹2,89,75,000");
  await expect(plan.getByLabel("Price", { exact: true })).toHaveValue("2,75,00,000");
});

test("a price typed before the scripts load is the one in the total", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((go) => (release = go));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const plan = page.getByRole("form", { name: "Full cost and EMI" });
  await plan.getByLabel("Price", { exact: true }).fill("5000000");
  release();
  await expect(page.getByTestId("cost-total")).toHaveText("₹50,00,000");
  await expect(plan.getByLabel("Home", { exact: true })).toHaveValue("");
});

test("a button pressed before the scripts load still opens its window", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((go) => (release = go));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: "Help me choose" }).filter({ visible: true }).click();
  release();
  await expect(page.locator("[data-assistant]")).toBeVisible();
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

test("menu opens, moves to a page and closes", async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 1024);
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#menu");
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL(/services/);
  await expect(menu).toBeHidden();
});
