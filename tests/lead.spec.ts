import { expect, test, type Page } from "@playwright/test";
import { asVisitor, catchWindows, enquiry, expectSent, FAILED, fillPerson, opened, ready, rowOf, rows, SHEET, visitor } from "./helpers";

test.beforeEach(({ page }) => asVisitor(page));

interface Email {
  to: string;
  subject: string;
  body: string;
}
const emailsAbout = async (page: Page, name: string) => ((await (await page.request.get(`${SHEET}/emails`)).json()) as Email[]).filter((e) => e.body.includes(name));

async function fill(page: Page, name: string) {
  const form = page.locator("#visit form");
  await form.getByLabel("Project or area").selectOption("Srijan Spacia");
  await form.getByLabel("Budget").selectOption("₹1 to 1.5 crore");
  await fillPerson(form, name);
  return form;
}

test("an enquiry becomes a row in the sheet, with everything attached", async ({ page }) => {
  const name = `Test ${test.info().project.name} ${Date.now()}`;
  await page.goto("/?utm_source=google&utm_campaign=madhyamgram");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("sr-utm"))).toContain("google");
  await page.goto("/contact");
  const form = await fill(page, name);
  await form.getByLabel("Date", { exact: true }).fill("2030-05-01");
  await form.getByLabel("Time of day").selectOption("Morning");
  await form.getByLabel("Message (optional)").fill("Please call after 6.");
  await form.getByRole("button", { name: "Send my request" }).click();
  await expectSent(page.locator("#visit"), name);
  await expect(page.locator("[data-sent]")).toContainText("This is a request, not a confirmed booking.");
  const row = (await rowOf(page, name))!;
  expect(Object.keys(row)).toEqual(["Date and time (India)", "Name", "Mobile", "Need", "Project or area", "Home size", "Budget", "Visit date", "Visit time", "Message", "Source", "Page", "Consent", "Status", "Property type", "Property size", "Expected price", "Property status"]);
  expect(row).toMatchObject({
    Mobile: "+919830012345",
    Need: "Site visit",
    "Project or area": "Srijan Spacia",
    Budget: "₹1 to 1.5 crore",
    "Visit date": "2030-05-01",
    "Visit time": "Morning",
    Message: "Please call after 6.",
    Source: "Contact form",
    Page: "/contact?utm_source=google&utm_campaign=madhyamgram",
    Consent: "Yes",
    Status: "New",
    "Property type": "",
  });
  // Indian time, within a few minutes of now
  expect(row["Date and time (India)"]).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  expect(Math.abs(Date.parse(`${row["Date and time (India)"].replace(" ", "T")}+05:30`) - Date.now())).toBeLessThan(180_000);
  const [alert, ...others] = await emailsAbout(page, name);
  expect(others).toEqual([]);
  expect(alert).toMatchObject({ to: "alerts@example.test", subject: "New enquiry: Site visit, Srijan Spacia" });
  expect(alert.body).toContain("Mobile: +919830012345");
});

test("the project page form sends its project", async ({ page }) => {
  const name = `Project ${test.info().project.name} ${Date.now()}`;
  await page.goto("/projects/crown-at-aquaview");
  // Large screens have the form at the side. Smaller ones have a button that opens the window.
  const wide = page.viewportSize()!.width > 1080;
  const card = page.locator(".enquiry-card");
  await expect(card).toBeVisible({ visible: wide });
  if (!wide) await page.locator(".enquiry-short").getByRole("button", { name: "Get details" }).click();
  const place = wide ? card : enquiry(page);
  await fillPerson(place.locator("form"), name);
  await place.locator("form").getByRole("button", { name: wide ? "Get details" : "Send enquiry" }).click();
  await expectSent(place, name);
  expect(await rowOf(page, name)).toMatchObject({ "Project or area": "Crown at Aquaview", Source: "Project page", Need: "Buy a home", Page: "/projects/crown-at-aquaview" });
});

test("asking for the brochure goes through the form", async ({ page }) => {
  const name = `Brochure ${test.info().project.name} ${Date.now()}`;
  await page.goto("/projects/srijan-orizon#brochure");
  await expect(page.locator("a[href$='.pdf']")).toHaveCount(0);
  const box = enquiry(page);
  await expect(box.getByRole("heading", { name: "Ask for the brochure" })).toBeVisible();
  await expect(box.getByLabel("Message (optional)")).toHaveValue("Please send me the brochure of Srijan Orizon.");
  await fillPerson(box.locator("form"), name);
  await box.getByRole("button", { name: "Send enquiry" }).click();
  await expectSent(box, name);
  expect(await rowOf(page, name)).toMatchObject({ "Project or area": "Srijan Orizon", Message: "Please send me the brochure of Srijan Orizon.", Source: "Project page" });
});

test("every other form reaches the sheet with its own name", async ({ page }, info) => {
  test.skip(!["chromium-390", "webkit-1440"].includes(info.project.name), "the server takes 120 enquiries in ten minutes");
  test.setTimeout(120_000);
  const tag = `${info.project.name} ${Date.now()}`;
  const box = enquiry(page);

  const top = `Top ${tag}`;
  await page.goto("/guides/gst-on-homes");
  await page.locator("header").getByRole("button", { name: /^Enquire/ }).click();
  await box.getByLabel("Project or area").selectOption("DTC Good Earth");
  await box.getByLabel("Message (optional)").fill("Second floor, please");
  await fillPerson(box.locator("form"), top);
  await box.getByRole("button", { name: "Send enquiry" }).click();
  await expectSent(box, top);
  expect(await rowOf(page, top)).toMatchObject({ Source: "Top enquiry button", Need: "Buy a home", "Project or area": "DTC Good Earth", Message: "Second floor, please", Page: "/guides/gst-on-homes" });

  const strip = `Strip ${tag}`;
  await page.goto("/");
  const call = page.locator("#call-back");
  await fillPerson(call.locator("form"), strip);
  await call.getByRole("button", { name: "Call me back" }).click();
  await expectSent(call, strip);
  expect(await rowOf(page, strip)).toMatchObject({ Source: "Quick call back", Need: "Call back", Page: "/" });

  const loan = `Loan ${tag}`;
  const search = page.locator("[data-finder-panel]");
  await search.getByRole("tab", { name: "Home loan help" }).click();
  await search.getByLabel("Home price").fill("60 lakh");
  await search.getByLabel("Mobile number").fill("9830012345");
  await search.getByRole("button", { name: "Get help" }).click();
  await expect(box.getByLabel("Mobile number"), "what was typed is carried over").toHaveValue("9830012345");
  await expect(box.getByLabel("What do you need?")).toHaveValue("Home loan help");
  await fillPerson(box.locator("form"), loan);
  await box.getByRole("button", { name: "Send enquiry" }).click();
  await expectSent(box, loan);
  expect(await rowOf(page, loan)).toMatchObject({ Source: "Home form", Need: "Home loan help", Message: "Home price: 60 lakh" });
  await box.getByRole("button", { name: "Close" }).click();

  const plot = `Plot ${tag}`;
  await page.locator("#sell").getByRole("button", { name: "Plot" }).click();
  await expect(box.getByRole("heading", { name: "Sell your property" })).toBeVisible();
  await expect(box.getByLabel("Property type")).toHaveValue("Plot");
  await expect(box.getByLabel("Budget"), "a seller has no budget").toHaveCount(0);
  await box.getByLabel("City and locality").fill("Rajarhat");
  await fillPerson(box.locator("form"), plot);
  await box.getByRole("button", { name: "Send enquiry" }).click();
  await expectSent(box, plot);
  expect(await rowOf(page, plot)).toMatchObject({ Source: "Home sell section", Need: "Sell a property", "Project or area": "Rajarhat", "Property type": "Plot", Budget: "" });

  const house = `House ${tag}`;
  await page.goto("/sell?property=house");
  const sell = page.locator("main form").first();
  await expect(sell.getByLabel("Property type")).toHaveValue("House or villa");
  await sell.getByLabel("City and locality").fill("Barasat, Kolkata");
  await sell.getByLabel("Size").fill("1,800 sq ft");
  await sell.getByLabel("Expected price (optional)").fill("90 lakh");
  await sell.getByLabel("Status").selectOption("Self-occupied");
  await fillPerson(sell, house);
  await sell.getByRole("button", { name: "Send the details" }).click();
  await expectSent(page.locator("main"), house);
  expect(await rowOf(page, house)).toMatchObject({
    Source: "Sell page",
    Need: "Sell a property",
    "Project or area": "Barasat, Kolkata",
    "Property type": "House or villa",
    "Property size": "1,800 sq ft",
    "Expected price": "90 lakh",
    "Property status": "Self-occupied",
    Page: "/sell",
  });
});

test("a double tap, or a second try after a lost answer, never makes a second row", async ({ page }, info) => {
  test.skip(!/390$/.test(info.project.name));
  test.slow();
  const once = `Double ${info.project.name} ${Date.now()}`;
  await page.goto("/contact");
  let form = await fill(page, once);
  await form.getByRole("button", { name: "Send my request" }).dblclick();
  await expectSent(page, once);
  expect((await rows(page.request)).filter((r) => r.Name === once)).toHaveLength(1);

  // The row was saved, but the answer never came back to the phone
  const lost = `Lost ${info.project.name} ${Date.now()}`;
  let first = true;
  const ids: string[] = [];
  await page.unroute("**/api/lead");
  await page.route("**/api/lead", async (route) => {
    ids.push((route.request().postDataJSON() as { id: string }).id);
    const answer = await route.fetch({ headers: { ...route.request().headers(), "x-real-ip": visitor() } });
    if (first) {
      first = false;
      return route.abort();
    }
    return route.fulfill({ response: answer });
  });
  await page.goto("/contact");
  form = await fill(page, lost);
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(form.getByText(FAILED)).toBeVisible({ timeout: 15_000 });
  await form.getByRole("button", { name: "Try again" }).click();
  await expectSent(page, lost);
  expect(ids).toHaveLength(2);
  expect(ids[0], "the same details keep their ID").toBe(ids[1]);
  expect((await rows(page.request)).filter((r) => r.Name === lost)).toHaveLength(1);
  expect(await emailsAbout(page, lost)).toHaveLength(1);
});

// A failure status, an error page, a plain "OK", a success without this lead's ID, and a sheet that cannot save
for (const kind of ["Fail500", "FailHtml", "FailText", "FailNoId", "FailOtherId", "FailSave"]) {
  test(`failure keeps the details and offers WhatsApp and a call: ${kind}`, async ({ page }) => {
    test.skip(kind !== "Fail500" && !test.info().project.name.endsWith("390"));
    await catchWindows(page);
    await page.goto("/contact");
    const form = await fill(page, kind);
    await form.getByRole("button", { name: "Send my request" }).click();
    await expect(form.getByText(FAILED)).toBeVisible({ timeout: 15_000 });
    await expect(page.locator("[data-sent]")).toHaveCount(0);
    await expect(page.getByText(/has been sent|Thank you/)).toHaveCount(0);
    await expect(form.getByLabel("Name")).toHaveValue(kind);
    await expect(form.getByLabel("Mobile number")).toHaveValue("98300 12345");
    await expect(form.getByRole("checkbox")).toBeChecked();
    await expect(form.getByRole("button", { name: "Try again" })).toBeEnabled();
    await expect(form.getByRole("link", { name: "Call Monotosh" })).toHaveAttribute("href", "tel:+918444911007");
    await form.getByRole("button", { name: "Send on WhatsApp" }).click();
    const text = await opened(page);
    expect(text).toContain("https://wa.me/918444911007");
    expect(text).toContain("I need: Site visit");
    expect(text).toContain("Srijan Spacia, ₹1 to 1.5 crore");
    expect(text).toContain(`Name: ${kind}`);
  });
}

test("offline, and before the sheet is connected, also count as a failure", async ({ page }) => {
  await page.unroute("**/api/lead");
  await page.route("**/api/lead", (r) => r.abort());
  await page.goto("/contact");
  const form = await fill(page, "Offline");
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(form.getByText(FAILED)).toBeVisible({ timeout: 15_000 });
  await page.unroute("**/api/lead");
  await page.route("**/api/lead", (r) => r.fulfill({ status: 503, json: { ok: false, reason: "unavailable" } }));
  await form.getByRole("button", { name: "Try again" }).click();
  await expect(form.getByText(FAILED)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("[data-sent]")).toHaveCount(0);
});

test("errors are shown and focused, and consent starts unticked", async ({ page }) => {
  await page.goto("/contact");
  await ready(page);
  let calls = 0;
  page.on("request", (r) => r.url().includes("/api/lead") && calls++);
  const form = page.locator("#visit form");
  const send = form.getByRole("button", { name: "Send my request" });
  await expect(form.getByRole("checkbox")).not.toBeChecked();
  await send.click();
  await expect(form.getByText("Enter your name")).toBeVisible();
  await expect(form.getByLabel("Name")).toBeFocused();
  await form.getByLabel("Name").fill("Asha");
  await form.getByLabel("Mobile number").fill("12345");
  await send.click();
  await expect(form.getByText("Enter a 10-digit Indian mobile number")).toBeVisible();
  await expect(form.getByLabel("Mobile number")).toBeFocused();
  await form.getByLabel("Mobile number").fill("98300 12345");
  await send.click();
  await expect(form.getByText("Tick this box so we can contact you")).toBeVisible();
  await expect(form.getByRole("checkbox")).toBeFocused();
  expect(calls, "nothing was sent").toBe(0);
});

test("the sell page also needs the kind of property and the place", async ({ page }) => {
  await page.goto("/sell");
  await ready(page);
  const form = page.locator("main form").first();
  await fillPerson(form, "Seller");
  await form.getByRole("button", { name: "Send the details" }).click();
  await expect(form.getByText("Choose the kind of property")).toBeVisible();
  await expect(form.getByText("Enter the city and locality")).toBeVisible();
  await expect(form.getByLabel("Property type")).toBeFocused();
});

test("the enquiry window opens only when asked, keeps what was typed, and gives the focus back", async ({ page, browserName }) => {
  await page.goto("/projects/srijan-nirvana");
  await ready(page);
  await page.waitForTimeout(600);
  const box = enquiry(page);
  await expect(box, "never opens by itself").toHaveCount(0);
  const opener = page.locator(".project-price").getByRole("button", { name: "Enquire now" });
  await opener.click();
  await expect(box.getByLabel("Project or area"), "the project is filled in").toHaveValue("Srijan Nirvana");
  await expect(box.getByRole("checkbox")).not.toBeChecked();
  const view = page.viewportSize()!;
  const size = (await box.boundingBox())!;
  expect(size.x).toBeGreaterThanOrEqual(0);
  expect(size.x + size.width).toBeLessThanOrEqual(view.width);
  expect(size.y).toBeGreaterThanOrEqual(0);
  expect(size.y + size.height).toBeLessThanOrEqual(view.height);
  // A stray tap outside must not throw away what was typed
  await box.getByLabel("Name").fill("Asha");
  if (view.width > 700) {
    await page.mouse.click(4, 4);
    await expect(box).toBeVisible();
    await expect(box.getByLabel("Name")).toHaveValue("Asha");
  }
  await page.keyboard.press("Escape");
  await expect(box).toHaveCount(0);
  if (browserName === "chromium") await expect(opener).toBeFocused();
});

test("the bottom bar hides while typing", async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768);
  await page.goto("/contact");
  await expect(page.locator(".bottom-bar")).toBeVisible();
  await page.locator("#visit form").getByLabel("Name").focus();
  await expect(page.locator(".bottom-bar")).toBeHidden();
});

test("API rules", async ({ request }) => {
  test.skip(test.info().project.name !== "chromium-1440");
  const good = { name: "Asha Roy", country: "91", mobile: "+91 98300-12345", need: "Buy a home", interest: "Srijan Spacia", budget: "Not sure yet", consent: true, elapsed: 9000, website: "", source: "Contact form", page: "/" };
  const post = (data: object, ip = visitor()) => request.post("/api/lead", { data, headers: { "x-real-ip": ip } });
  expect((await post(good)).status()).toBe(200);
  expect((await post({ ...good, country: "971", mobile: "050 123 4567" })).status()).toBe(200);
  expect((await post({ ...good, website: "spam" })).status(), "honeypot").toBe(400);
  expect((await post({ ...good, elapsed: 300 })).status(), "too fast").toBe(400);
  expect((await post({ ...good, source: "Somewhere else" })).status(), "unknown form").toBe(400);
  expect((await post({ ...good, consent: false })).status(), "no consent").toBe(422);
  expect((await post({ ...good, mobile: "5830012345" })).status(), "bad number").toBe(422);
  expect((await post({ ...good, need: "Free money" })).status(), "unknown need").toBe(422);
  expect((await post({ ...good, interest: "Other project" })).status(), "unknown project").toBe(422);
  expect((await post({ ...good, visitDate: "2020-01-01" })).status(), "past date").toBe(422);
  expect((await post({ ...good, visitDate: "2030-02-31" })).status(), "impossible date").toBe(422);
  expect((await post({ ...good, message: "x".repeat(650) })).status(), "too long").toBe(422);
  expect((await post({ ...good, source: "Sell page", need: "Sell a property" })).status(), "a seller without a place").toBe(422);
  expect((await request.post("/api/lead", { data: good, headers: { origin: "https://evil.example", "x-real-ip": visitor() } })).status(), "other site").toBe(403);
  const ip = visitor();
  const codes = [];
  for (let i = 0; i < 9; i++) codes.push((await post(good, ip)).status());
  expect(codes).toEqual([...Array(8).fill(200), 429]);
});

test("the sheet script checks the secret, stores risky text safely and saves even if the email fails", async ({ request }) => {
  test.skip(test.info().project.name !== "chromium-1440");
  const run = Date.now();
  const lead = { secret: "test-secret-for-the-mock-sheet", id: `direct-${run}`, name: `Direct ${run}`, mobile: "+919830012345", project: "Test" };
  const post = async (data: object) => (await request.post(`${SHEET}/exec`, { data })).json();
  const named = async (name: string) => (await rows(request)).filter((r) => r.Name === name);
  expect(await post({ ...lead, secret: "wrong" })).toEqual({ ok: false, reason: "secret" });
  expect(await post({ ...lead, secret: undefined })).toEqual({ ok: false, reason: "secret" });
  expect(await post({ ...lead, mobile: "" })).toEqual({ ok: false, reason: "incomplete" });
  expect(await named(lead.name)).toHaveLength(0);
  // The same enquiry twice: both are answered with "saved", and there is one row
  for (let i = 0; i < 2; i++) expect(await post(lead)).toEqual({ ok: true, id: lead.id });
  expect(await named(lead.name)).toHaveLength(1);

  const risky = [`=IMPORTXML("https://example.test/${run}")`, `+1+1+${run}`, `-2+3-${run}`, `@SUM(${run})`];
  for (const [i, name] of risky.entries()) expect(await post({ ...lead, id: `risky-${run}-${i}`, name })).toEqual({ ok: true, id: `risky-${run}-${i}` });
  for (const name of risky) expect(await named(name), name).toHaveLength(1);
  expect(await (await request.get(`${SHEET}/formulas`)).json()).toEqual([]);

  expect(await post({ ...lead, id: `no-mail-${run}`, name: `MailDown ${run}` })).toEqual({ ok: true, id: `no-mail-${run}` });
  expect(await named(`MailDown ${run}`)).toHaveLength(1);
  expect(await (await request.get(`${SHEET}/test-setup`)).json()).toMatchObject({ Name: "=1+1 (test row, please delete)" });
});
