import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { assistant, asVisitor, isPhone, openAssistant, rowOf, say } from "./helpers";

test.beforeEach(({ page }) => asVisitor(page));

test("loads only when asked for, says it is automated, and closes", async ({ page, browserName }) => {
  const scripts: string[] = [];
  page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  await page.goto("/");
  await page.waitForTimeout(800);
  await expect(assistant(page), "never opens by itself").toHaveCount(0);
  const before = scripts.length;
  const chat = await openAssistant(page);
  expect(scripts.length, "its code came only now").toBeGreaterThan(before);
  await expect(chat.getByRole("heading", { name: "Sara", exact: true })).toBeVisible();
  await expect(chat.getByText("Sarkar Realty automated assistant", { exact: true })).toBeVisible();
  await expect(chat.getByText("Hello, I am Sara, Sarkar Realty's automated assistant. Shall we find you a home?", { exact: true })).toBeVisible();
  // Four choices in two columns, and nothing that is of no use yet
  const boxes = [];
  for (const name of ["Find a home", "Prices", "Loan and EMI", "Book a visit"]) boxes.push((await chat.getByRole("button", { name, exact: true }).boundingBox())!);
  expect(boxes[0].y).toBe(boxes[1].y);
  expect(boxes[2].y).toBe(boxes[3].y);
  expect(boxes[0].x).toBe(boxes[2].x);
  expect(await chat.locator("[data-buttons] button").count()).toBe(4);
  for (const name of ["Back", "Start again"]) await expect(chat.getByRole("button", { name })).toHaveCount(0);
  await expect(chat.getByRole("link", { name: "Talk to Monotosh on WhatsApp" })).toHaveAttribute("href", /wa\.me\/918444911007/);

  const box = (await chat.boundingBox())!;
  const view = page.viewportSize()!;
  if (isPhone(page)) expect(box).toMatchObject({ x: 0, y: 0, width: view.width, height: view.height });
  else {
    // A floating window that never touches the edges
    expect(box.width).toBe(420);
    expect(box.height).toBeLessThanOrEqual(680);
    expect(box.y).toBeGreaterThanOrEqual(24);
    expect(Math.round(box.x + box.width)).toBe((await page.evaluate(() => document.documentElement.clientWidth)) - 24);
    expect(Math.round(box.y + box.height)).toBe(view.height - 24);
    // The page behind stays usable
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).not.toBe("hidden");
  }
  if (isPhone(page)) await chat.getByRole("button", { name: "Close" }).click();
  else {
    await chat.getByLabel("Type your question").focus();
    await page.keyboard.press("Escape");
  }
  await expect(chat).toBeHidden();
  if (browserName === "chromium") await expect(page.locator(isPhone(page) ? '.bottom-bar [data-open="ask"]' : ".ask-button")).toBeFocused();
});

test("finds a home by buttons, then goes back, forward and starts again", async ({ page }) => {
  await page.goto("/");
  const chat = await openAssistant(page);
  const press = (name: string) => chat.getByRole("button", { name, exact: true }).last().click();
  await press("Find a home");
  await expect(chat.getByText("Which area would you like?")).toBeVisible();
  await press("Near Sector V (Mahisbathan)");
  await expect(chat.getByText("What size of home?")).toBeVisible();
  await press("4 BHK");
  await expect(chat.getByText("What is your budget?")).toBeVisible();
  await press("Above ₹1.5 crore");
  const card = chat.locator('[data-card="crown-at-aquaview"]');
  await expect(card).toBeVisible();
  await expect(card.getByRole("img")).toBeVisible();
  await expect(card).toContainText("4 BHK starts at ₹2.75 crore, inside your budget.");

  await press("Back");
  await expect(card).toHaveCount(0);
  await expect(chat.getByText("What is your budget?")).toBeVisible();
  await press("Up to ₹60 lakh");
  await expect(chat.getByText("No home here matches all of that")).toBeVisible();

  // Answers stay while the visitor closes the chat
  await chat.getByRole("button", { name: "Close" }).click();
  await openAssistant(page);
  await expect(chat.getByText("No home here matches all of that")).toBeVisible();
  await press("Start again");
  await expect(chat.locator("[data-reply]")).toHaveCount(1);
  expect(await page.evaluate(() => sessionStorage.getItem("sr-needs") ?? "{}")).toBe("{}");
});

test("typed questions get clear answers", async ({ page }) => {
  await page.goto("/");
  await openAssistant(page);
  await expect(await say(page, "good earth price")).toContainText("From ₹48 lakh");
  const no = await say(page, "Give me 10% discount and guaranteed profit");
  await expect(no).toContainText("I cannot give or promise a discount.");
  await expect(no).toContainText("I cannot promise a profit");
  await expect(await say(page, "3bhk under 1 cr")).toContainText("These 3 homes fit best");
  await expect(await say(page, "blah blah xyz")).toContainText("I am not sure I understood that.");
  // The conversation is not stored anywhere in the browser
  const stored = await page.evaluate(() => JSON.stringify({ ...sessionStorage, ...localStorage }));
  expect(stored).not.toMatch(/discount|blah|good earth/i);
});

test("EMI in the chat asks for the bank's rate", async ({ page }) => {
  await page.goto("/");
  const chat = await openAssistant(page);
  await chat.getByRole("button", { name: "Loan and EMI" }).click();
  await expect(chat.getByLabel("Interest %")).toHaveValue("");
  await chat.getByLabel("Loan, ₹ lakh").fill("50");
  await chat.getByLabel("Interest %").fill("8.5");
  await chat.getByLabel("Years").fill("20");
  await chat.getByRole("button", { name: "Estimate the EMI" }).click();
  await expect(chat.getByText("About ₹43,391 a month.")).toBeVisible();
  await expect(chat.getByText(/Estimate only\. Your bank decides/)).toBeVisible();
});

test("ask about this home, then book a visit in the chat", async ({ page }) => {
  const name = `Chat ${test.info().project.name} ${Date.now()}`;
  await page.goto("/projects/srijan-spacia");
  await page.getByRole("button", { name: "Ask about this home" }).click();
  const chat = assistant(page);
  await expect(chat.locator('[data-card="srijan-spacia"]')).toBeVisible();
  await say(page, "possession kab milega");
  await expect(chat.getByText("31 December 2032")).toBeVisible();
  await chat.getByRole("button", { name: "Book a visit", exact: true }).last().click();
  const form = chat.locator("form[aria-label='Send my request']");
  await form.getByLabel("Date").fill("2030-05-01");
  await form.getByLabel("Time of day").selectOption("Morning");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Mobile number").fill("98300 12345");
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(form.getByText(/Tick this box/), "consent is needed").toBeVisible();
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(chat.getByText("Request sent")).toBeVisible({ timeout: 12_000 });
  await expect(chat.getByText("This is a request, not a confirmed booking.")).toBeVisible();
  expect(await rowOf(page, name)).toMatchObject({ Form: "Chatbot: visit", "Project or area": "Srijan Spacia", "Visit date": "2030-05-01", "Visit time": "Site visit, Morning", Mobile: "+919830012345", Page: "/projects/srijan-spacia" });
});

test("a chat request that cannot be saved is not called sent", async ({ page }) => {
  await page.goto("/");
  const chat = await openAssistant(page);
  await say(page, "please call me back");
  const form = chat.locator("form[aria-label='Send my request']");
  await form.getByLabel("Name").fill("Fail500");
  await form.getByLabel("Mobile number").fill("98300 12345");
  if (await form.getByLabel("Project or area").count()) await form.getByLabel("Project or area").selectOption({ index: 1 });
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(form.getByText("We could not send your request.")).toBeVisible({ timeout: 12_000 });
  await expect(chat.getByText("Request sent")).toHaveCount(0);
  await expect(form.getByRole("button", { name: "Send on WhatsApp" })).toBeVisible();
});

test("help me choose, and a link inside the chat", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Help me choose" }).filter({ visible: true }).click();
  const chat = assistant(page);
  await expect(chat.getByText("I can help you choose. Three short questions.")).toBeVisible();
  await say(page, "nirvana");
  await chat.locator('[data-card="srijan-nirvana"]').getByRole("link", { name: "View home" }).click();
  await expect(page).toHaveURL(/srijan-nirvana$/);
  // On a phone the page must be visible. On a large screen the panel can stay beside it.
  if (isPhone(page)) await expect(chat).toBeHidden();
  else await expect(chat).toBeVisible();
});

test("the chat is accessible and fits", async ({ page }, info) => {
  await page.goto("/");
  const chat = await openAssistant(page);
  await say(page, "3bhk under 1 cr");
  await say(page, "good earth price");
  expect(await chat.evaluate((el) => [el, ...el.querySelectorAll("*")].filter((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflowX !== "visible" && x.clientWidth > 1 && !x.matches("select, input, .swipe")).map((x) => x.className))).toEqual([]);
  if (["chromium-390", "chromium-1440"].includes(info.project.name)) {
    const axe = await new AxeBuilder({ page }).include("[data-assistant]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.nodes.map((x) => x.target).join(" | ")}`)).toEqual([]);
  }
});

test("the text box stays above an open keyboard", async ({ page }) => {
  test.skip(!isPhone(page));
  await page.goto("/");
  const chat = await openAssistant(page);
  // An iPhone keyboard covers the page without changing its size. Only the visual viewport gets smaller.
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport!, "height", { configurable: true, get: () => 420 });
    window.visualViewport!.dispatchEvent(new Event("resize"));
  });
  const bottom = async () => {
    const input = (await chat.getByLabel("Type your question").boundingBox())!;
    return input.y + input.height;
  };
  await expect.poll(bottom).toBeLessThanOrEqual(420);
  expect((await chat.getByRole("button", { name: "Close" }).boundingBox())!.y).toBeGreaterThanOrEqual(0);
});
