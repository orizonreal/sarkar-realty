import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const SHEET = "http://127.0.0.1:4010";
export const isPhone = (page: Page) => page.viewportSize()!.width < 768;

let n = 0;
/** Each test looks like a different visitor, so the rate limit does not mix them up. */
export const visitor = () => `10.${process.pid % 250}.${Math.floor(Math.random() * 250)}.${n++ % 250}`;
export const asVisitor = (page: Page) =>
  page.route("**/api/lead", (route) => route.continue({ headers: { ...route.request().headers(), "x-real-ip": visitor() } }));

export const rows = async (request: APIRequestContext) => (await (await request.get(SHEET)).json()) as Record<string, string>[];
export const rowOf = async (page: Page, name: string) => (await rows(page.request)).find((r) => r.Name === name);

/** Phones: the home page planner shows the total first. Charges and the loan open with a button each. */
export async function openCosts(page: Page) {
  if (!isPhone(page)) return;
  for (const name of ["Add charges", "Add loan"]) await page.getByRole("button", { name, exact: true }).click();
}

/** Keeps the address a button tries to open in a new window. */
export const catchWindows = (page: Page) =>
  page.addInitScript(() => {
    window.open = (url) => ((window as unknown as { opened: string }).opened = String(url), null);
  });
export const opened = async (page: Page) => decodeURIComponent(await page.evaluate(() => (window as unknown as { opened: string }).opened));

/** The scripts have started, so every button and field works. */
export const ready = (page: Page) => page.waitForFunction(() => (window as unknown as { srReady?: boolean }).srReady);

export const assistant = (page: Page) => page.locator("[data-assistant]");
export async function openAssistant(page: Page) {
  await page.locator(isPhone(page) ? '.bottom-bar [data-open="ask"]' : ".ask-button").click();
  await expect(assistant(page)).toBeVisible();
  return assistant(page);
}
export async function say(page: Page, text: string) {
  const chat = assistant(page);
  const before = await chat.locator("[data-reply]").count();
  await chat.getByLabel("Type your question").fill(text);
  await chat.getByRole("button", { name: "Send" }).click();
  await expect(chat.locator("[data-reply]")).toHaveCount(before + 1);
  return chat.locator("[data-reply]").last();
}
