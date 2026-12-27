import { expect, test } from "@playwright/test";
import media from "../content/media.generated.json" with { type: "json" };
import { plansByHome } from "../lib/plans";

const slugs = Object.keys(media.projects) as (keyof typeof media.projects)[];

test("every project shows only its own pictures, described and labelled", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  for (const slug of slugs) {
    const { photos, plans } = media.projects[slug];
    expect(photos.length, slug).toBeGreaterThanOrEqual(slug === "majestique-rhythm-county" ? 4 : 6);
    expect(plans.length, slug).toBeGreaterThan(0);
    for (const p of [...photos, ...plans]) {
      expect(p.src).toContain(`/projects-media/${slug}/`);
      expect(p.alt.length, p.src).toBeGreaterThan(12);
    }
    await page.goto(`/projects/${slug}`);
    const shown = await page.locator("main img").evaluateAll((imgs) =>
      imgs.filter((i) => !i.closest("[aria-labelledby=similar]")).map((i) => ({ src: decodeURIComponent((i as HTMLImageElement).src), label: i.closest("button, figure, div")!.textContent })),
    );
    expect(shown.length, slug).toBeGreaterThan(6);
    for (const s of shown) {
      expect(s.src).toContain(`/media/${slug}-`);
      if (!/plan/.test(s.src)) expect(s.label!.includes("Artist's impression"), s.src).toBe(!/photo/.test(s.src));
    }
  }
});

test("floor plans are chosen by home type", async ({ page }) => {
  await page.goto("/projects/crown-at-aquaview");
  const plans = page.getByRole("list", { name: "Floor plans of Crown at Aquaview" });
  const choices = page.getByRole("group", { name: "Choose a home type" });
  await expect(choices.getByRole("button")).toHaveText(["3 BHK + 2T", "3 BHK + 3T", "4 BHK + 3T", "4 BHK + 4T", "Whole floors"]);
  await choices.getByRole("button", { name: "4 BHK + 3T" }).click();
  for (const text of await plans.getByRole("listitem").allTextContents()) expect(text).toMatch(/^Tower T4\. Unit \w, 4 BHK \+ 3T$/);
  await plans.getByRole("button").first().click();
  await expect(page.getByRole("dialog", { name: "Floor plans of Crown at Aquaview" }).getByText(/^1 of \d+\. /)).toBeVisible();
});

test("what the client has not confirmed is not on the site", async ({ request }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  const crown = media.projects["crown-at-aquaview"].plans;
  expect(new Set(crown.map((p) => ("group" in p ? p.group : null)))).toEqual(new Set(["Tower T2", "Tower T4"]));
  expect(JSON.stringify(media), "no photograph of Rhythm County, and no other towers of Crown").not.toMatch(/-photo\b|aquaview[-/]plan-(t1|t3|t5|site)/);
  for (const file of ["crown-at-aquaview/plan-t1-unit-a", "crown-at-aquaview/plan-t5-unit-a", "crown-at-aquaview/plan-site", "majestique-rhythm-county/02-swimming-pool-photo"]) expect((await request.get(`/projects-media/${file}.webp`)).status(), file).toBe(404);
});

test("no floor plan is lost when they are grouped", ({}, info) => {
  test.skip(info.project.name !== "chromium-1440");
  for (const slug of slugs) {
    const plans = media.projects[slug].plans as Parameters<typeof plansByHome>[0];
    const shown = new Set(plansByHome(plans).flatMap((g) => g.plans.map((p) => p.src)));
    expect(shown.size, slug).toBe(plans.length);
  }
});

test("photo gallery and floor plan zoom", async ({ page, browserName }) => {
  await page.goto("/projects/srijan-spacia");
  const photos = page.getByRole("list", { name: "Pictures of Srijan Spacia" });

  // Swipe strip on phones and tablets
  if (page.viewportSize()!.width < 1024) {
    await photos.scrollIntoViewIfNeeded();
    await photos.evaluate((el) => el.scrollTo({ left: el.clientWidth }));
    await expect.poll(() => photos.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
  }
  // The large opening picture opens the full-screen viewer at the first picture
  await page.locator("[data-opening]").click();
  await expect(page.getByRole("dialog", { name: "Pictures of Srijan Spacia" }).getByText(/^1 of 9/)).toBeVisible();
  await page.keyboard.press("Escape");

  // Full screen, next, close with Escape
  await page.locator("section").getByRole("button", { name: "See all 9 pictures" }).click();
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
