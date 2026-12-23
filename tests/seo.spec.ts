import { expect, test } from "@playwright/test";

test("every page in the sitemap has unique, complete metadata", async ({ request }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(urls).toHaveLength(14);
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const url of urls) {
    const path = url.replace("https://sarkar-realty.com", "") || "/";
    const html = await (await request.get(path)).text();
    const pick = (re: RegExp) => html.match(re)?.[1] ?? "";
    const title = pick(/<title>(.*?)<\/title>/);
    const description = pick(/<meta name="description" content="(.*?)"/);
    expect(title.length, path).toBeGreaterThan(15);
    expect(description.length, path).toBeGreaterThan(60);
    titles.add(title);
    descriptions.add(description);
    expect(pick(/<link rel="canonical" href="(.*?)"/), path).toBe(url);
    const image = pick(/<meta property="og:image" content="(.*?)"/).replace("https://sarkar-realty.com", "");
    const res = await request.get(image);
    expect(res.headers()["content-type"], image).toBe("image/jpeg");
    expect((await res.body()).length, image).toBeLessThan(300_000);
    const types = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])["@type"]);
    expect(types, path).toContain("RealEstateAgent");
    if (path !== "/") expect(types, path).toContain("BreadcrumbList");
    if (path.startsWith("/projects/")) expect(types, path).toContain("FAQPage");
    expect(html, path).not.toMatch(/aggregateRating|\bCONFIRM\b/);
    if (path.startsWith("/projects/")) expect(html).toContain("Sarkar Realty is a channel partner, not the developer. Please confirm all details");
  }
  expect(titles.size).toBe(urls.length);
  expect(descriptions.size).toBe(urls.length);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://sarkar-realty.com/sitemap.xml");
  expect((await request.get("/projects/unknown")).status()).toBe(404);
});

test("nothing is requested from other companies until the visitor asks", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-390");
  test.skip(Boolean(process.env.NEXT_PUBLIC_GA_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID), "analytics is switched on");
  const outside: string[] = [];
  page.on("request", (r) => !r.url().startsWith("http://localhost:3100") && !r.url().startsWith("data:") && outside.push(r.url()));
  for (const path of ["/", "/projects/srijan-spacia", "/contact"]) {
    await page.goto(path);
    await page.waitForTimeout(1200);
  }
  expect(outside).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);
});
