import { expect, test } from "@playwright/test";
import { company } from "../content/company";
import { launchGaps, productionIndexingAllowed, reraWarnings } from "../lib/launch";

test("every page in the sitemap has unique, complete metadata", async ({ request }, info) => {
  test.skip(info.project.name !== "chromium-1440");
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  // Home, Projects and its six pages, Compare, Services, About, Buyer's guide, Contact, Sell, Privacy, Terms, four areas and ten guides
  expect(urls).toHaveLength(30);
  expect(urls.some((u) => u.endsWith("/saved")), "a personal page is of no use to search engines").toBe(false);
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
    const hidden = !productionIndexingAllowed();
    expect(/<meta name="robots" content="noindex, nofollow"/.test(html), path).toBe(hidden);
    expect((await request.get(path)).headers()["x-robots-tag"], path).toBe("noindex");
    if (path.startsWith("/projects/")) expect(html).toContain("We are a channel partner, not the developer.");
    expect(html, path).toContain("Please confirm all details with the developer and on the RERA website before booking.");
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
  for (const path of ["/", "/projects/srijan-spacia", "/contact", "/sell", "/areas/pune", "/guides/rera-registration"]) {
    await page.goto(path);
    await page.waitForTimeout(1200);
  }
  expect(outside).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);

  // The map loads only after a tap
  await page.route(/google\.com/, (r) => r.fulfill({ contentType: "text/html", body: "map" }));
  await page.goto("/projects/srijan-spacia");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Show the map here" }).click();
  await expect(page.getByTitle("Map of Srijan Spacia")).toHaveAttribute("src", /google\.com\/maps/);
  expect(outside.length).toBeGreaterThan(0);
});

test("the launch list covers what Google must wait for", ({}, info) => {
  test.skip(info.project.name !== "chromium-1440");
  const gaps = (env: Record<string, string>) => launchGaps(env).join("\n");
  const ready = { SITE_LAUNCH_APPROVED: "true", LEAD_WEBHOOK_URL: "https://script.google.com/macros/s/abc/exec", LEAD_WEBHOOK_SECRET: "x".repeat(24) };
  expect(gaps({})).toContain("LEAD_WEBHOOK_URL is not set");
  expect(gaps({ ...ready, SITE_LAUNCH_APPROVED: "false" })).toContain("SITE_LAUNCH_APPROVED");
  expect(gaps({ ...ready, LEAD_WEBHOOK_URL: "https://example.test" })).toContain("must be the Google web app address");
  expect(gaps({ ...ready, LEAD_WEBHOOK_SECRET: "short" })).toContain("LEAD_WEBHOOK_SECRET");
  // Once the company details are filled in, nothing is left
  expect(gaps(ready)).toBe(company.email ? "" : "Email address");
});

test("warns 60 days before one of our agent registrations runs out", ({}, info) => {
  test.skip(info.project.name !== "chromium-1440");
  const on = (day: string) => reraWarnings(new Date(`${day}T12:00:00Z`));
  expect(on("2026-12-28")).toEqual([]);
  // West Bengal, 9 March 2030
  expect(on("2030-01-07")).toEqual([]);
  expect(on("2030-01-08")).toEqual([expect.stringMatching(/^West Bengal agent RERA WBRERA\/A\/SOU\/2025\/000652 expires on 2030-03-09, in 60 days/)]);
  expect(on("2030-03-09")).toHaveLength(1);
  expect(on("2030-03-10")).toEqual([expect.stringContaining("EXPIRED")]);
  // Maharashtra, 17 December 2031
  const pune = (day: string) => on(day).filter((w) => w.startsWith("Maharashtra"));
  expect(pune("2031-10-17")).toEqual([]);
  expect(pune("2031-10-18")).toEqual([expect.stringMatching(/A031262606476 expires on 2031-12-17, in 60 days/)]);
  expect(pune("2031-12-18")).toEqual([expect.stringContaining("EXPIRED")]);
});
