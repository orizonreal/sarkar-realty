import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

let n = 0;
/** Each test looks like a different visitor, so the rate limit does not mix them up. */
const visitor = () => `10.${process.pid % 250}.${Math.floor(Math.random() * 250)}.${n++ % 250}`;
test.beforeEach(async ({ page }) => {
  await page.route("**/api/lead", (route) => route.continue({ headers: { ...route.request().headers(), "x-real-ip": visitor() } }));
});

async function fill(page: Page, name: string) {
  const form = page.locator("#visit form");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Mobile number").fill("98300 12345");
  if (await form.getByLabel("Project or area").count()) await form.getByLabel("Project or area").selectOption("Srijan Spacia");
  await form.getByLabel("Budget").selectOption("₹1 to 1.5 crore");
  await form.getByRole("checkbox", { name: /may call or message me/ }).check();
  return form;
}
const SHEET = "http://127.0.0.1:4010";
const rows = async (request: APIRequestContext) => (await (await request.get(SHEET)).json()) as Record<string, string>[];

test("an enquiry becomes a row in the sheet, with everything attached", async ({ page }) => {
  const name = `Test ${test.info().project.name} ${Date.now()}`;
  await page.goto("/?utm_source=google&utm_campaign=madhyamgram");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("sr-utm"))).toContain("google");
  await page.goto("/contact");
  const form = await fill(page, name);
  await form.getByText("Add a preferred date and time").click();
  await form.getByLabel("Date", { exact: true }).fill("2030-05-01");
  await form.getByLabel("Time of day").selectOption("Morning");
  await form.getByRole("button", { name: "Request a site visit" }).click();
  await expect(page.getByText("Thank you. Your request has reached us.")).toBeVisible({ timeout: 10_000 });
  const row = (await rows(page.request)).find((r) => r.Name === name)!;
  expect(row).toMatchObject({ Mobile: "+919830012345", "Project or area": "Srijan Spacia", Budget: "₹1 to 1.5 crore", "Visit date": "2030-05-01", "Visit time": "Morning", Page: "/contact", Form: "contact", "UTM source": "google", "UTM campaign": "madhyamgram" });
  // Indian time, within a few minutes of now
  expect(row["Date and time (IST)"]).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  expect(Math.abs(Date.parse(`${row["Date and time (IST)"].replace(" ", "T")}+05:30`) - Date.now())).toBeLessThan(180_000);
  const emails = (await (await page.request.get(`${SHEET}/emails`)).json()) as { to: string; subject: string; body: string }[];
  const alert = emails.find((e) => e.body.includes(name))!;
  expect(alert).toMatchObject({ to: "alerts@example.test", subject: "New enquiry: Srijan Spacia" });
  expect(alert.body).toContain("Mobile: +919830012345");
});

test("the project page form sends its project", async ({ page }) => {
  const name = `Project ${test.info().project.name} ${Date.now()}`;
  await page.goto("/projects/crown-at-aquaview");
  const form = await fill(page, name);
  await form.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.getByText("Thank you. Your request has reached us.")).toBeVisible({ timeout: 10_000 });
  expect((await rows(page.request)).find((r) => r.Name === name)).toMatchObject({ "Project or area": "Crown at Aquaview", Form: "project-enquiry" });
});

test("asking for the brochure goes through the form", async ({ page }) => {
  const name = `Brochure ${test.info().project.name} ${Date.now()}`;
  await page.goto("/projects/srijan-orizon");
  const box = page.getByRole("checkbox", { name: "Please send me the brochure" });
  await expect(box).not.toBeChecked();
  await expect(page.locator("a[href$='.pdf']")).toHaveCount(0);
  await page.getByRole("link", { name: "Ask for the brochure" }).click();
  await expect(box).toBeChecked();
  const form = page.locator("#visit form");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Mobile number").fill("98300 12345");
  await form.getByLabel("Budget").selectOption("Not sure yet");
  await form.getByRole("checkbox", { name: /may call or message me/ }).check();
  await form.getByRole("button", { name: "Send my enquiry" }).click();
  await expect(page.getByText("Thank you. Your request has reached us.")).toBeVisible({ timeout: 10_000 });
  expect((await rows(page.request)).find((r) => r.Name === name)).toMatchObject({ "Project or area": "Srijan Orizon", Form: "project-brochure" });
});

// A failure status, an error page, a plain "OK", a success without this lead's ID, and a sheet that cannot save
for (const kind of ["Fail500", "FailHtml", "FailText", "FailNoId", "FailOtherId", "FailSave"]) {
  test(`failure keeps the details and offers WhatsApp: ${kind}`, async ({ page }) => {
    test.skip(kind !== "Fail500" && !test.info().project.name.endsWith("390"));
    await page.addInitScript(() => {
      window.open = (url) => ((window as unknown as { opened: string }).opened = String(url), null);
    });
    await page.goto("/contact");
    const form = await fill(page, kind);
    await form.getByRole("button", { name: "Request a site visit" }).click();
    await expect(form.getByText("We could not send your request.")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("Thank you")).toHaveCount(0);
    await expect(form.getByLabel("Name")).toHaveValue(kind);
    await expect(form.getByLabel("Mobile number")).toHaveValue("98300 12345");
    await expect(form.getByRole("checkbox")).toBeChecked();
    await form.getByRole("button", { name: "Send on WhatsApp" }).click();
    const opened = decodeURIComponent(await page.evaluate(() => (window as unknown as { opened: string }).opened));
    expect(opened).toContain("Interested in: Srijan Spacia");
    expect(opened).toContain(`Name: ${kind}`);
  });
}

test("offline also counts as a failure", async ({ page }) => {
  await page.unroute("**/api/lead");
  await page.route("**/api/lead", (r) => r.abort());
  await page.goto("/contact");
  const form = await fill(page, "Offline");
  await form.getByRole("button", { name: "Request a site visit" }).click();
  await expect(form.getByText("We could not send your request.")).toBeVisible({ timeout: 10_000 });
});

test("errors are shown and focused, and consent starts unticked", async ({ page }) => {
  await page.goto("/contact");
  const form = page.locator("#visit form");
  await expect(form.getByRole("checkbox")).not.toBeChecked();
  await form.getByRole("button", { name: "Request a site visit" }).click();
  await expect(form.getByText("Enter your name")).toBeVisible();
  await expect(form.getByLabel("Name")).toBeFocused();
  await form.getByLabel("Name").fill("Asha");
  await form.getByLabel("Mobile number").fill("12345");
  await form.getByRole("button", { name: "Request a site visit" }).click();
  await expect(form.getByText("Enter a 10-digit Indian mobile number")).toBeVisible();
  await expect(form.getByLabel("Mobile number")).toBeFocused();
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
  const good = { name: "Asha Roy", country: "91", mobile: "+91 98300-12345", interest: "Srijan Spacia", budget: "Not sure yet", consent: true, elapsed: 9000, website: "", form: "api", page: "/" };
  const post = (data: object, ip = visitor()) => request.post("/api/lead", { data, headers: { "x-real-ip": ip } });
  expect((await post(good)).status()).toBe(200);
  expect((await post({ ...good, country: "971", mobile: "050 123 4567" })).status()).toBe(200);
  expect((await post({ ...good, website: "spam" })).status(), "honeypot").toBe(400);
  expect((await post({ ...good, elapsed: 300 })).status(), "too fast").toBe(400);
  expect((await post({ ...good, consent: false })).status(), "no consent").toBe(422);
  expect((await post({ ...good, mobile: "5830012345" })).status(), "bad number").toBe(422);
  expect((await post({ ...good, interest: "Other project" })).status(), "unknown project").toBe(422);
  expect((await post({ ...good, visitDate: "2020-01-01" })).status(), "past date").toBe(422);
  expect((await post({ ...good, visitDate: "2030-02-31" })).status(), "impossible date").toBe(422);
  expect((await request.post("/api/lead", { data: good, headers: { origin: "https://evil.example", "x-real-ip": visitor() } })).status(), "other site").toBe(403);
  const ip = visitor();
  const codes = [];
  for (let i = 0; i < 9; i++) codes.push((await post(good, ip)).status());
  expect(codes).toEqual([...Array(8).fill(200), 429]);
});

test("the sheet script checks the secret, stores risky text safely and saves even if the email fails", async ({ request }) => {
  test.skip(test.info().project.name !== "chromium-1440");
  const lead = { secret: "test-secret-for-the-mock-sheet", id: "direct-1", name: "Direct", mobile: "+919830012345", project: "Test" };
  const post = async (data: object) => (await request.post(`${SHEET}/exec`, { data })).json();
  expect(await post({ ...lead, secret: "wrong" })).toEqual({ ok: false, reason: "secret" });
  expect(await post({ ...lead, secret: undefined })).toEqual({ ok: false, reason: "secret" });
  expect(await post({ ...lead, mobile: "" })).toEqual({ ok: false, reason: "incomplete" });
  expect((await rows(request)).filter((r) => r["Enquiry ID"] === "direct-1")).toHaveLength(0);

  const risky = ['=IMPORTXML("https://example.test")', "+1+1", "-2+3", "@SUM(1)"];
  for (const [i, name] of risky.entries()) expect(await post({ ...lead, id: `risky-${i}`, name })).toEqual({ ok: true, id: `risky-${i}` });
  expect((await rows(request)).filter((r) => r["Enquiry ID"].startsWith("risky-")).map((r) => r.Name)).toEqual(risky);
  expect(await (await request.get(`${SHEET}/formulas`)).json()).toEqual([]);

  expect(await post({ ...lead, id: "no-mail", name: "MailDown" })).toEqual({ ok: true, id: "no-mail" });
  expect((await rows(request)).some((r) => r["Enquiry ID"] === "no-mail")).toBe(true);
  expect(await (await request.get(`${SHEET}/test-setup`)).json()).toMatchObject({ Name: "=1+1 (test row, please delete)" });
});
