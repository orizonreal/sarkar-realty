import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { areas } from "../content/areas";
import { guides } from "../content/guides";
import { projects } from "../content/projects";
import { ready } from "./helpers";

const projectPages = projects.map((p) => `/projects/${p.slug}`);
const three = "/compare?homes=srijan-spacia,dtc-good-earth,crown-at-aquaview";
const pages = ["/", "/projects", "/projects?q=nothing-like-this", ...projectPages, "/compare", three, "/saved", "/sell", ...areas.map((a) => `/areas/${a.id}`), ...guides.map((g) => `/guides/${g.slug}`), "/about", "/services", "/buyers-guide", "/contact", "/privacy", "/terms", "/nope"];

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
      // What a finger can really hit: the small look of some buttons has a larger area around it, so the points
      // 21px above, below and beside the middle must still belong to them. With a mouse, 24px is enough for plain lists of links.
      const root = document.documentElement;
      root.style.scrollBehavior = "auto";
      const hits = (el: Element) => {
        const r = el.getBoundingClientRect();
        const half = width > 1080 && el.closest("footer, .head-tel, .banner-dots") ? 11.5 : 21;
        el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
        const b = el.getBoundingClientRect();
        const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
        const own = (dx: number, dy: number) => {
          const at = document.elementsFromPoint(x + dx, y + dy).find((e) => !e.closest(".ask-button, .bottom-bar, .site-head, [data-compare-bar], .on-this-page") || e.closest(".ask-button, .bottom-bar, .site-head, [data-compare-bar], .on-this-page")!.contains(el));
          return Boolean(at && (el.contains(at) || (at.closest("label") as HTMLLabelElement | null)?.control === el));
        };
        return (r.width >= 43.5 || (own(-half, 0) && own(half, 0))) && (r.height >= 43.5 || (own(0, -half) && own(0, half)));
      };
      const small = [...document.querySelectorAll("a, button, select, input:not([type=radio]):not([type=checkbox]):not([type=range]), summary")]
        .filter((el) => seen(el) && !el.closest("[aria-hidden=true]") && !el.matches("a[href='#main'], .field-plain"))
        // Not the links inside sentences, and the links that cover a whole card
        .filter((el) => !(el.tagName === "A" && getComputedStyle(el).display === "inline") && !hits(el))
        .map((el) => `${el.tagName} ${el.textContent?.trim().slice(0, 30)} ${Math.round(el.getBoundingClientRect().height)}px`);
      window.scrollTo(0, 0);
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
  const hero = page.locator("[data-banner]");
  let last = 0;
  // In this order, none on top of another, all above the bottom bar: the words, a real project, then the search.
  await ready(page);
  for (const target of [hero.locator("h1"), hero.getByText(/^Personal property advice/), hero.locator("[data-on] .banner-card"), page.locator("[data-finder-panel]").getByRole("tab", { name: "Buy" }), page.getByRole("combobox", { name: "Area, project or builder" }), page.getByRole("button", { name: "Search homes" })]) {
    const box = (await target.filter({ visible: true }).boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(last - 1);
    last = box.y + box.height;
    expect(last).toBeLessThanOrEqual(bar + 1);
  }
});

// Every page at every width the owner asked for. The eight projects above already cover 360, 390, 768 and 1440.
for (const [name, viewport] of Object.entries({
  "320px": { width: 320, height: 640 },
  "430px": { width: 430, height: 932 },
  "a phone on its side": { width: 844, height: 390 },
  "1024px": { width: 1024, height: 768 },
  "1366px": { width: 1366, height: 768 },
  "1920px": { width: 1920, height: 1080 },
  "200% zoom of 1280px": { width: 640, height: 400 },
})) {
  test(`no sideways scrolling, cut text or lost buttons at ${name}`, async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("1440"));
    test.setTimeout(150_000);
    await page.setViewportSize(viewport);
    for (const path of pages) {
      await page.goto(path);
      const seen = await page.evaluate(() => {
        const shown = (el: Element) => (el as HTMLElement).checkVisibility({ visibilityProperty: true });
        const width = document.documentElement.clientWidth;
        return {
          over: document.documentElement.scrollWidth - width,
          cut: [...document.querySelectorAll("main h1, main h2, main h3, main p, main td, main th, main dd, .btn, .chip")].filter((el) => shown(el) && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).display !== "inline").map((el) => el.textContent?.trim().slice(0, 40)),
          // Buttons that stand partly outside of the screen, unless their row can be swiped
          outside: [...document.querySelectorAll("main a, main button, main input, main select, header a, header button")]
            .filter((el) => shown(el) && !el.closest("[aria-hidden=true]"))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              if (r.width < 2 || (r.left >= -1 && r.right <= width + 1)) return false;
              for (let p = el.parentElement; p; p = p.parentElement) if (["auto", "scroll"].includes(getComputedStyle(p).overflowX)) return false;
              return true;
            })
            .map((el) => el.outerHTML.slice(0, 80)),
        };
      });
      expect(seen, path).toEqual({ over: expect.any(Number), cut: [], outside: [] });
      expect(seen.over, path).toBeLessThanOrEqual(0);
    }
  });
}

for (const [width, height] of [[1366, 768], [1440, 900]]) {
  test(`project pages show the name, price, key facts and main button without scrolling at ${width}x${height}`, async ({ page }, info) => {
    test.skip(!info.project.name.endsWith("1440"));
    await page.setViewportSize({ width, height });
    for (const path of projectPages) {
      await page.goto(path);
      const parts = { name: page.locator("h1"), price: page.locator(".project-price b"), button: page.locator(".project-price").getByRole("button", { name: "Enquire now" }), facts: page.locator("[data-key-facts]") };
      for (const [part, target] of Object.entries(parts)) {
        const box = (await target.boundingBox())!;
        expect(box.y, `${path}: ${part}`).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height, `${path}: ${part}`).toBeLessThanOrEqual(height);
      }
    }
  });
}

test("text at 200% size does not overflow", async ({ page }, info) => {
  test.skip(!info.project.name.includes("390"));
  test.slow();
  for (const path of ["/", "/projects", "/projects/srijan-spacia", "/projects/majestique-rhythm-county", "/compare?homes=srijan-spacia,dtc-good-earth", "/services", "/about", "/buyers-guide", "/contact", "/sell", "/areas/pune", "/guides/rera-registration"]) {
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
  await expect(page.locator("#homes article:visible")).toHaveCount(6);
  await expect(page.locator("h1")).toBeVisible();
  // The search still works as a plain form, and the menus open
  const search = page.locator("[data-finder-panel] form").first();
  await search.locator("input[name=q]").fill("Pune");
  await search.getByRole("button", { name: "Search homes" }).click();
  await expect(page).toHaveURL(/\/projects\?q=Pune/);
  await page.goto("/");
  // Tools that need scripts step aside and say what to do instead
  await expect(page.locator("#tools form")).toHaveCount(3);
  for (const form of await page.locator("#tools form").all()) await expect(form).toBeHidden();
  await expect(page.locator("#tools").getByText(/These tools need JavaScript/)).toBeVisible();
  await page.goto("/projects");
  await expect(page.locator("main article:visible")).toHaveCount(6);
  await expect(page.locator("[data-filters]")).toBeHidden();
  await expect(page.locator("[data-filters-phone]")).toBeHidden();
  await page.goto("/contact");
  await expect(page.locator("#visit").getByText(/Please call or WhatsApp/)).toBeVisible();
  await context.close();
});

test("3D art is whole and never on dark green", async ({ page }) => {
  for (const [path, least] of [["/", 20], ["/services", 5], ["/sell", 1]] as const) {
    await page.goto(path);
    const art = await page.locator("main img[src*='/art/']").evaluateAll((imgs) =>
      imgs.filter((i) => i.checkVisibility()).map((i) => {
        const r = i.getBoundingClientRect();
        const real = Number(i.getAttribute("width")) / Number(i.getAttribute("height"));
        return { src: (i as HTMLImageElement).src.split("/").pop(), width: Math.round(r.width), tile: Boolean(i.closest(".picks")), whole: Math.abs(r.width / r.height - real) < 0.03 || getComputedStyle(i).objectFit === "contain", dark: Boolean(i.closest(".on-green, .bg-banyan")) };
      }),
    );
    expect(art.length, path).toBeGreaterThanOrEqual(path === "/sell" && page.viewportSize()!.width <= 1080 ? 0 : least);
    for (const a of art) {
      // 46px in the eight picture buttons on phones, as in the design
      expect(a.width, a.src).toBeGreaterThanOrEqual(a.tile ? 46 : 56);
      expect(a.whole, `${a.src} is not cropped or stretched`).toBe(true);
      expect(a.dark, a.src).toBe(false);
    }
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

// The short titles in "Three checks before you book" are plain bold text in the design
test("each heading uses Marcellus and no price does", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  for (const path of ["/", "/projects", "/projects/srijan-spacia", "/compare?homes=srijan-spacia,dtc-good-earth", "/saved", "/sell", "/areas/pune", "/guides/gst-on-homes", "/about", "/services", "/buyers-guide", "/contact"]) {
    await page.goto(path);
    const report = await page.evaluate(() => {
      const font = (el: Element) => getComputedStyle(el).fontFamily;
      const own = (el: Element) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
      return {
        headings: [...document.querySelectorAll("main h1, main h2, main h3")].filter((h) => !h.matches(".points h3") && (!/marcellus/i.test(font(h)) || getComputedStyle(h).fontWeight !== "400")).map((h) => h.textContent),
        prices: [...document.querySelectorAll("main *")].filter((el) => /₹/.test(own(el)) && /^[^,]*marcellus/i.test(font(el))).map((el) => el.textContent),
      };
    });
    expect(report, path).toEqual({ headings: [], prices: [] });
  }
});

for (const [name, width, height, most] of [["desktop-1366", 1366, 768, 6_500], ["desktop-1440", 1440, 900, 6_500], ["desktop-1920", 1920, 1080, 6_500], ["phone", 390, 844, 12_600]] as const) {
  // The owner asked for a much shorter page. It was about 12,000px on large screens. With the founder's career and the five steps, which the owner added, it is 6,353px, and 12,455px on a phone.
  test(`the home page stays short: ${name}`, async ({ page }, info) => {
    test.skip(!info.project.name.endsWith(width < 768 ? "390" : "1440"));
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.waitForLoadState("load");
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(most);
  });
}

for (const [width, height] of [[767, 1180], [1023, 1366], [1920, 1080], [2560, 1440], [3840, 2160]]) {
  test(`no picture is larger than its real size at ${width}px`, async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440");
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/projects", ...projectPages, three, "/services", "/sell", "/areas/north-kolkata", "/areas/pune", "/about", "/buyers-guide", "/contact"]) {
      await page.goto(path);
      const larger = await page.locator("main img").evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).filter((i) => i.checkVisibility() && /\.webp/.test(i.src)).flatMap((i) => {
          const crop = [...i.parentElement!.querySelectorAll<HTMLSourceElement>("source[media]")].find((s) => matchMedia(s.media).matches);
          const [w, h] = ["width", "height"].map((side) => Number((crop ?? i).getAttribute(side)));
          const across = i.clientWidth / w;
          const down = i.clientHeight / h;
          const scale = getComputedStyle(i).objectFit === "cover" ? Math.max(across, down) : Math.min(across, down);
          return scale > 1.005 ? [`${i.src.split("/").pop()} ${scale.toFixed(2)}x`] : [];
        }),
      );
      expect(larger, path).toEqual([]);
    }
  });
}

test("Ask Sara is her round picture while scrolling, then a full label that covers nothing", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 768);
  test.slow();
  // Without her welcome message, which holds her in the corner for 15 seconds
  await page.addInitScript(() => sessionStorage.setItem("sr:no-welcome", "1"));
  await page.goto("/");
  await ready(page);
  const button = page.locator(".ask-button");
  await expect(button).toHaveAccessibleName("Ask Sara");
  /** Words and controls of the page that lie under the button. */
  const covered = () =>
    button.evaluate((b) => {
      if (getComputedStyle(b).visibility === "hidden") return [];
      const r = b.getBoundingClientRect();
      const hit = (q: DOMRect) => q.width > 1 && q.right > r.left + 1 && q.left < r.right - 1 && q.bottom > r.top + 1 && q.top < r.bottom - 1;
      const main = document.querySelector("main")!;
      const range = document.createRange();
      const words = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const found: string[] = [];
      while (words.nextNode()) {
        const text = words.currentNode;
        if (!text.textContent!.trim() || !text.parentElement!.checkVisibility({ visibilityProperty: true })) continue;
        range.selectNodeContents(text);
        if ([...range.getClientRects()].some(hit)) found.push(text.textContent!.trim());
      }
      for (const c of main.querySelectorAll("a, button, input, select, summary")) if (!c.querySelector("img") && c.checkVisibility() && [...c.getClientRects()].some(hit)) found.push(c.outerHTML.slice(0, 60));
      return found;
    });
  const end = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
  let labels = 0;
  await expect(button, "there from the start").toBeVisible();
  for (let i = 1; i <= 14; i++) {
    const moving = await button.evaluate(async (b, y) => {
      const moved = new Promise((go) => window.addEventListener("scroll", go, { once: true }));
      window.scrollTo(0, y);
      await moved;
      return (b as HTMLElement).dataset.size;
    }, (end / 14) * i);
    expect(moving, "small while the page moves").toBe("icon");
    await page.waitForTimeout(1_000);
    expect(await covered(), `after stopping at ${Math.round((end / 14) * i)}px`).toEqual([]);
    await expect(button, "always within reach when the page stands still").toBeVisible();
    if ((await button.getAttribute("data-size")) === "label") labels++;
  }
  // On tablets the owner accepts three times: the founder section and the five steps leave less free space in the corner
  expect(labels, "the full label comes back").toBeGreaterThanOrEqual(page.viewportSize()!.width <= 1080 ? 3 : 4);
});
