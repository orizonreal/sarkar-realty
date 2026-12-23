import { expect, test, type Page } from "@playwright/test";
import { calculateEmi } from "../lib/emi";

const phone = (page: Page) => page.viewportSize()!.width < 768;
const names = (page: Page) => page.locator("[data-matches] > li:visible h3").allTextContents();

test.describe("budget line", () => {
  test("starts at ₹1 crore with the closest match first", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("budget-value")).toHaveText("₹1 crore");
    expect(await names(page)).toEqual(["Srijan Orizon", "Srijan Spacia", "Majestique Rhythm County", "DTC Good Earth"]);
  });

  test("keyboard", async ({ page }) => {
    await page.goto("/");
    const slider = page.getByRole("slider", { name: "Your budget" });
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("budget-value")).toHaveText("₹1.02 crore");
    await page.keyboard.press("PageUp");
    await expect(slider).toHaveAttribute("aria-valuetext", "₹1.22 crore, 5 projects");
    await page.keyboard.press("End");
    await expect(page.getByTestId("budget-value")).toHaveText("₹2.5 crore");
    expect((await names(page))[0]).toBe("Crown at Aquaview");
    await page.keyboard.press("Home");
    await expect(page.getByTestId("budget-value")).toHaveText("₹40 lakh");
    await expect(page.getByRole("heading", { name: "No project starts at or below ₹40 lakh" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Ask Monotosh on WhatsApp" })).toHaveAttribute("href", /wa\.me\/918444911007\?text=.*%E2%82%B940%20lakh/);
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
    await expect(page.getByRole("heading", { name: "2 projects start under ₹75 lakh" })).toBeVisible();
    expect(await names(page)).toEqual(["DTC Good Earth", "Majestique Rhythm County"]);

    const middle = page.getByRole("button", { name: "₹75 L to ₹1.5 Cr" });
    await middle.click();
    await expect(middle).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("slider")).toHaveAttribute("aria-valuetext", "₹75 L to ₹1.5 Cr, 3 projects");
    expect(await names(page)).toEqual(["Srijan Spacia", "Srijan Orizon", "Srijan Nirvana"]);

    await page.getByRole("button", { name: "Above ₹1.5 Cr" }).click();
    await expect(page.getByRole("heading", { name: "1 project starts above ₹1.5 crore" })).toBeVisible();
    expect(await names(page)).toEqual(["Crown at Aquaview"]);

    // Moving the line again shows everything up to that budget.
    await middle.click();
    await page.getByRole("slider").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(middle).toHaveAttribute("aria-pressed", "false");
    await expect(value).toHaveText("₹1.47 crore");
    expect(await names(page)).toEqual(["Srijan Nirvana", "Srijan Orizon", "Srijan Spacia", "Majestique Rhythm County", "DTC Good Earth"]);
  });

  test("markers and names do not overlap", async ({ page }) => {
    await page.goto("/");
    const clashes = await page.evaluate(() => {
      const visible = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.checkVisibility()).map((e) => e.getBoundingClientRect());
      const boxes = [...visible("[data-name]"), ...visible("[data-dot]"), ...visible("[data-testid=budget-value]"), ...visible("label[for=budget]")];
      let n = 0;
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => { if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) n++; }));
      return n;
    });
    expect(clashes).toBe(0);
  });
});

test("filters live in the URL and can be shared", async ({ page }) => {
  await page.goto("/projects?homes=3&budget=100&utm_source=ad");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(4);
  if (phone(page)) {
    await page.getByRole("button", { name: "Filters (2)" }).click();
    const sheet = page.getByRole("dialog");
    await sheet.getByText("South Kolkata").click();
    await expect(sheet.getByRole("button", { name: "Show 1 project" })).toBeVisible();
    await sheet.getByRole("button", { name: "Show 1 project" }).click();
    await expect(sheet).toBeHidden();
  } else {
    await page.locator("[data-filters]").getByText("South Kolkata").click();
  }
  await expect(page).toHaveURL(/area=south-kolkata&homes=3&budget=100&utm_source=ad/);
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(cards).toHaveCount(1);
  await page.goto("/projects?homes=bungalow&budget=60");
  await expect(page.getByRole("heading", { name: "No project matches all of these" })).toBeVisible();
  await page.locator("main").getByRole("button", { name: "Clear filters" }).last().click();
  await expect(cards).toHaveCount(6);
});

test("area link from the home page opens the filtered list", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Near Sector V" }).click();
  await expect(page).toHaveURL(/\/projects\?area=sector-v/);
  await expect(page.locator("main article")).toHaveCount(1);
});

test("EMI sums", async ({ page }) => {
  // ₹50 lakh at 8.5% for 20 years is ₹43,391 a month on standard EMI tables.
  expect(Math.round(calculateEmi(5_000_000, 8.5, 20)!.monthly)).toBe(43391);
  expect(calculateEmi(1_200_000, 0, 10)).toEqual({ monthly: 10_000, total: 1_200_000, interest: 0 });
  expect(calculateEmi(0, 8, 20)).toBeNull();
  await page.goto("/");
  await expect(page.getByTestId("emi-monthly")).toHaveText("₹43,391");
  await page.getByLabel("Loan amount in rupees").fill("3000000");
  await page.getByLabel("Interest, % a year").fill("9");
  await page.getByLabel("Years", { exact: true }).fill("15");
  await expect(page.getByTestId("emi-monthly")).toHaveText("₹30,428");
  await page.getByLabel("Years", { exact: true }).fill("");
  await expect(page.getByTestId("emi-monthly")).toHaveText("–");
});

test("typing before the scripts load still counts", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  await page.locator("#emi-amount").fill("3000000");
  await expect(page.locator("#emi-amount-words")).toHaveText("₹30,00,000, which is ₹30 lakh");
  await expect(page.locator("#emi-amount")).toHaveValue("3000000");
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
