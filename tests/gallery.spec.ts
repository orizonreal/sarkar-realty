import { expect, test } from "@playwright/test";
import media from "../content/media.generated.json" with { type: "json" };

const slugs = Object.keys(media.projects) as (keyof typeof media.projects)[];

test("every project shows only its own pictures, described and labelled", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  for (const slug of slugs) {
    const { photos, plans } = media.projects[slug];
    expect(photos.length, slug).toBeGreaterThanOrEqual(6);
    expect(plans.length, slug).toBeGreaterThan(0);
    for (const p of [...photos, ...plans]) {
      expect(p.src).toContain(`/projects-media/${slug}/`);
      expect(p.alt.length, p.src).toBeGreaterThan(12);
    }
    await page.goto(`/projects/${slug}`);
    const shown = await page.locator("main img").evaluateAll((imgs) =>
      imgs.filter((i) => !i.closest("[aria-labelledby=similar]")).map((i) => ({ src: decodeURIComponent((i as HTMLImageElement).src), label: i.parentElement!.textContent })),
    );
    expect(shown.length, slug).toBeGreaterThan(photos.length);
    for (const s of shown) {
      expect(s.src).toContain(`/projects-media/${slug}/`);
      if (!/plan/.test(s.src)) expect(s.label!.includes("Artist's impression"), s.src).toBe(!/photo/.test(s.src));
    }
  }
});

test("tower buttons choose the floor plans", async ({ page }) => {
  await page.goto("/projects/crown-at-aquaview");
  const plans = page.getByRole("list", { name: "Floor plans of Crown at Aquaview" });
  await expect(plans.getByRole("img").first()).toHaveAttribute("alt", /tower T2/);
  await page.getByRole("button", { name: "Tower T4" }).click();
  for (const alt of await plans.getByRole("img").evaluateAll((els) => els.map((e) => (e as HTMLImageElement).alt))) expect(alt).toMatch(/tower T4/);
  await plans.getByRole("button").first().click();
  await expect(page.getByRole("dialog", { name: "Floor plans of Crown at Aquaview" }).getByText(/^1 of \d+\. /)).toBeVisible();
});

test("photo gallery and floor plan zoom", async ({ page, browserName }) => {
  await page.goto("/projects/srijan-spacia");
  const photos = page.getByRole("list", { name: "Pictures of Srijan Spacia" });

  // Swipe strip
  await photos.scrollIntoViewIfNeeded();
  await photos.evaluate((el) => el.scrollTo({ left: el.clientWidth }));
  await expect.poll(() => photos.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);

  // Full screen, next, close with Escape
  await page.getByRole("button", { name: "See all 9 pictures" }).click();
  const dialog = page.getByRole("dialog", { name: "Pictures of Srijan Spacia" });
  await expect(dialog.getByText(/^1 of 9/)).toBeVisible();
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog.getByText(/^2 of 9/)).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByText(/^1 of 9/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  // Floor plan: buttons, then a real two-finger pinch
  const plans = page.getByRole("list", { name: "Floor plans of Srijan Spacia" });
  await plans.getByRole("button").first().click();
  const sheet = page.getByRole("dialog", { name: "Floor plans of Srijan Spacia" });
  const zoom = () => sheet.locator("[data-zoom]").getAttribute("data-zoom").then(Number);
  await sheet.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(zoom).toBe(1.5);
  await sheet.getByRole("button", { name: "Zoom out" }).click();
  await expect.poll(zoom).toBe(1);
  if (browserName === "chromium" && page.viewportSize()!.width < 768) {
    const box = (await sheet.locator("[data-zoom]").boundingBox())!;
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const cdp = await page.context().newCDPSession(page);
    const pinch = (type: "touchStart" | "touchMove" | "touchEnd", d?: number) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: d === undefined ? [] : [{ x: cx - d, y: cy, id: 0 }, { x: cx + d, y: cy, id: 1 }] });
    await pinch("touchStart", 30);
    for (const d of [45, 60, 80, 100]) await pinch("touchMove", d);
    await pinch("touchEnd");
    await expect.poll(zoom).toBeGreaterThan(2.5);
    expect(await page.evaluate(() => window.visualViewport!.scale), "the page itself must not zoom").toBe(1);
  }
});
