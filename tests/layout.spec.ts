import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/", "/projects", "/projects/dtc-good-earth", "/projects/majestique-rhythm-county", "/projects/srijan-spacia", "/projects/srijan-orizon", "/projects/srijan-nirvana", "/projects/crown-at-aquaview", "/compare", "/compare?homes=srijan-spacia,dtc-good-earth,crown-at-aquaview", "/about", "/services", "/buyers-guide", "/contact", "/privacy", "/terms", "/nope"];

for (const path of pages) {
  test(`layout and accessibility ${path}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !m.text().includes("404") && errors.push(m.text()));
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);

    const report = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const seen = (el: Element) => (el as HTMLElement).checkVisibility({ visibilityProperty: true });
      const small = [...document.querySelectorAll("a, button, select, input:not([type=radio]):not([type=checkbox]):not([type=range]), summary")]
        .filter((el) => seen(el) && !el.closest("[aria-hidden=true]") && !el.matches("a[href='#main'], .field-plain"))
        .filter((el) => {
          const inline = el.tagName === "A" && getComputedStyle(el).display === "inline"; // links inside sentences, and whole-card links
          const r = el.getBoundingClientRect();
          return !inline && (r.height < 43.5 || r.width < 43.5);
        })
        .map((el) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)} ${Math.round(el.getBoundingClientRect().height)}px`);
      // Text cut off by its own box
      const cut = [...document.querySelectorAll("main h1, main h2, main h3, main p, main td, main th, main dd, .btn, .chip")]
        .filter((el) => seen(el) && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline")
        .map((el) => el.textContent?.trim().slice(0, 40));
      const tiny = [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=range]), select, textarea")].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).length;
      return { over: document.documentElement.scrollWidth - width, small, cut, tiny };
    });
    expect(report.over, "sideways scrolling").toBeLessThanOrEqual(0);
    expect(report.small, "tap targets under 44px").toEqual([]);
    expect(report.cut, "cut text").toEqual([]);
    expect(report.tiny, "inputs under 16px").toBe(0);

    if (["chromium-390", "chromium-1440"].includes(info.project.name)) {
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test("hero fits the first screen on a phone", async ({ page }, info) => {
  test.skip(!info.project.name.endsWith("390"));
  await page.goto("/");
  const bar = (await page.locator(".bottom-bar").boundingBox())!.y;
  const hero = page.locator("section").first();
  let last = 0;
  // In this order, none on top of another, all above the bottom bar
  for (const target of [hero.locator("h1"), hero.getByText(/^Personal property advice/), hero.getByRole("link", { name: "Find my home" }), hero.getByRole("button", { name: "Help me choose" }), hero.getByRole("link", { name: /Crown at Aquaview.*Artist/ })]) {
    const box = (await target.filter({ visible: true }).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(last - 1);
    last = box.y + box.height;
    expect(last).toBeLessThanOrEqual(bar + 1);
  }
});

for (const [name, viewport] of Object.entries({ "320px": { width: 320, height: 640 }, "430px": { width: 430, height: 932 }, landscape: { width: 844, height: 390 }, "1024px": { width: 1024, height: 768 }, "1920px": { width: 1920, height: 1080 }, "200% zoom of 1280px": { width: 640, height: 400 } })) {
  test(`no sideways scrolling at ${name}`, async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("1440"));
    await page.setViewportSize(viewport);
    for (const path of ["/", "/projects", "/projects/majestique-rhythm-county", "/projects/srijan-nirvana", "/projects/crown-at-aquaview", "/compare?homes=srijan-spacia,dtc-good-earth,crown-at-aquaview", "/about", "/services", "/buyers-guide", "/contact"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
    }
  });
}

test("text at 200% size does not overflow", async ({ page }, info) => {
  test.skip(!info.project.name.includes("390"));
  for (const path of ["/", "/projects", "/projects/srijan-spacia", "/projects/majestique-rhythm-county", "/compare?homes=srijan-spacia,dtc-good-earth", "/services", "/about", "/buyers-guide", "/contact"]) {
    await page.goto(path);
    await page.addStyleTag({ content: "html{font-size:200%!important}" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(2);
  }
});

test("works without JavaScript", async ({ browser }, info) => {
  test.skip(!/390|1440/.test(info.project.name));
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: info.project.use.viewport, baseURL: info.project.use.baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("[data-homes] article:visible")).toHaveCount(6);
  await expect(page.locator("#budget")).toBeHidden();
  // Buttons that need scripts step aside, and the main one is a link to the list
  for (const button of await page.locator("button[data-open], [data-save]").all()) await expect(button).toBeHidden();
  if (info.project.name.endsWith("390")) await expect(page.locator("section").first().getByRole("link", { name: "Find my home" })).toHaveAttribute("href", "/projects");
  await page.goto("/projects");
  await expect(page.locator("main article:visible")).toHaveCount(6);
  await expect(page.locator("[data-filters]")).toBeHidden();
  await expect(page.getByRole("button", { name: "Filters" })).toBeHidden();
  await context.close();
});

test("the cut edges of the hands meet an edge", async ({ page }) => {
  await page.goto("/services");
  const hands = await page.locator("img[src*='service-buying-help']").evaluate((img) => {
    const r = img.getBoundingClientRect();
    const box = img.closest("div")!.getBoundingClientRect();
    return { left: r.left + r.width * 0.02, right: r.right - r.width * 0.02 - box.right, box: box.left, clipped: getComputedStyle(img.closest("div")!).overflow };
  });
  expect(hands.box).toBe(0);
  expect(hands.clipped).toBe("hidden");
  expect(hands.left, "left sleeve reaches the screen edge").toBeLessThanOrEqual(0);
  expect(hands.right, "right sleeve reaches the edge").toBeGreaterThanOrEqual(0);
});

test("the filters are in the page before the scripts run, so the list does not jump", async ({ page }) => {
  let release = () => {};
  const released = new Promise<void>((go) => (release = go));
  await page.route(/\/_next\/static\/.*\.js/, async (route) => {
    await released;
    await route.continue();
  });
  await page.goto("/projects", { waitUntil: "commit" });
  const first = page.locator("main article").first();
  await expect(first).toBeVisible();
  // fonts.ready waits for the held scripts, so look at the fonts themselves
  await page.waitForFunction(() => document.fonts.status === "loaded");
  const wide = page.viewportSize()!.width >= 768;
  const bar = page.locator("[data-filters]");
  await expect(bar, "the styles are in").toBeVisible({ visible: wide });
  const before = (await first.boundingBox())!.y;
  if (wide) await bar.getByText("South Kolkata").click();
  release();
  if (wide) {
    // Picked before the scripts loaded, and it still counts
    await expect(page.locator("main article")).toHaveCount(2);
    await expect(page).toHaveURL(/area=south-kolkata/);
  } else {
    await expect(async () => {
      await page.getByRole("button", { name: "Filters" }).click({ timeout: 1000 });
      await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
    }).toPass();
  }
  expect((await first.boundingBox())!.y).toBeCloseTo(before, 0);
});

test("3D art is large, whole, and never on dark green", async ({ page }) => {
  await page.goto("/");
  const art = await page.locator("[data-services] img, [data-journey] img").evaluateAll((imgs) =>
    imgs.map((i) => {
      const r = i.getBoundingClientRect();
      return { src: (i as HTMLImageElement).src.split("/").pop(), width: Math.round(r.width), square: Math.abs(r.width - r.height) < 2, dark: Boolean(i.closest(".on-green, .bg-banyan")) };
    }),
  );
  expect(art).toHaveLength(10);
  const least = page.viewportSize()!.width < 768 ? 220 : 260;
  for (const a of art) {
    expect(a.width, a.src).toBeGreaterThanOrEqual(least);
    expect(a.square, `${a.src} is not cropped or stretched`).toBe(true);
    expect(a.dark, a.src).toBe(false);
  }
});

test("no blank picture boxes while scrolling", async ({ page }, info) => {
  test.skip(!/390|1440/.test(info.project.name));
  for (const path of ["/", "/projects/srijan-spacia"]) {
    await page.goto(path);
    // Art and floor plans sit on white or mist. Every project picture has a small preview behind it from the first paint, so nothing is an empty green box
    const bare = await page.locator("main img").evaluateAll((imgs) =>
      imgs.filter((i) => !(i as HTMLImageElement).complete || !(i as HTMLImageElement).naturalWidth).filter((i) => !/\/art\/|-plan-/.test((i as HTMLImageElement).src) && !getComputedStyle(i).backgroundImage.includes("data:image")).map((i) => (i as HTMLImageElement).src),
    );
    expect(bare, path).toEqual([]);
  }
});

test("each heading uses Marcellus and no price does", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  for (const path of ["/", "/projects", "/projects/srijan-spacia", "/compare?homes=srijan-spacia,dtc-good-earth", "/about", "/services", "/buyers-guide", "/contact"]) {
    await page.goto(path);
    const report = await page.evaluate(() => {
      const font = (el: Element) => getComputedStyle(el).fontFamily;
      const own = (el: Element) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
      return {
        headings: [...document.querySelectorAll("main h1, main h2, main h3")].filter((h) => !/marcellus/i.test(font(h)) || getComputedStyle(h).fontWeight !== "400").map((h) => h.textContent),
        prices: [...document.querySelectorAll("main *")].filter((el) => /₹/.test(own(el)) && /^[^,]*marcellus/i.test(font(el))).map((el) => el.textContent),
      };
    });
    expect(report, path).toEqual({ headings: [], prices: [] });
  }
});
