import { expect, test } from "@playwright/test";
import { calculateEmi } from "../lib/emi";
import { formatRupees } from "../lib/format";
import { assistant, asVisitor, enquiry, expectSent, fillPerson, isPhone, openAssistant, ready, rowOf, say } from "./helpers";

// Four buyers, from the first screen to the end.
test.beforeEach(({ page }) => asVisitor(page));

test("₹60 lakh in Madhyamgram: finder, project page, visit request", async ({ page }) => {
  const name = `Madhyamgram ${test.info().project.name} ${Date.now()}`;
  await page.goto("/");
  await ready(page);
  const finder = page.locator("[data-finder]");
  await page.locator("#services").getByRole("button", { name: "Find my home" }).click();
  for (const option of ["To live in", "North Kolkata", "2 BHK", "Up to ₹60 lakh", "Within 3 months"]) await finder.getByRole("button", { name: option }).click();
  await expect(finder.getByRole("heading", { name: "This home fits best" })).toBeVisible();
  await expect(finder.locator("[data-result]")).toHaveCount(1);
  await expect(finder).toContainText("2 BHK from ₹48 lakh");
  await expect(finder).toContainText("2 BHK starts at ₹48 lakh, inside your budget.");
  await expect(finder.locator("input"), "no phone number is asked for").toHaveCount(0);

  await finder.getByRole("link", { name: "View home" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "DTC Good Earth" })).toBeVisible();
  await expect(finder).toHaveCount(0);
  await ready(page);
  if (isPhone(page)) await page.locator(".bottom-bar").getByRole("button", { name: "Book visit" }).click();
  else {
    await page.locator(".project-price").getByRole("button", { name: "Enquire now" }).click();
    await enquiry(page).getByLabel("What do you need?").selectOption("Site visit");
  }
  const box = enquiry(page);
  await expect(box.getByLabel("What do you need?")).toHaveValue("Site visit");
  await expect(box.getByLabel("Project or area")).toHaveValue("DTC Good Earth");
  await expect(box.getByLabel("Budget"), "the budget is already filled in").toHaveValue("Up to ₹60 lakh");
  await fillPerson(box.locator("form"), name);
  await box.getByRole("button", { name: "Send enquiry" }).click();
  await expectSent(box, name);
  await expect(box.getByText("This is a request, not a confirmed booking.")).toBeVisible();
  expect(await rowOf(page, name)).toMatchObject({ "Project or area": "DTC Good Earth", Budget: "Up to ₹60 lakh", Need: "Site visit", Source: "Project page" });
});

test("₹2.5 crore near Sector V: ask the assistant, then look at the 4 BHK", async ({ page }) => {
  await page.goto("/");
  await openAssistant(page);
  const reply = await say(page, "2.5 crore near Sector V");
  await expect(reply).toContainText("Crown at Aquaview");
  await expect(reply).toContainText("From ₹2.02 crore");
  await expect(reply).toContainText("Indicative, including GST and EDC");
  await reply.getByRole("link", { name: "View home" }).click();
  await expect(page).toHaveURL(/crown-at-aquaview$/);
  if (isPhone(page)) await expect(assistant(page)).toBeHidden();
  else await assistant(page).getByRole("button", { name: "Close" }).click();
  await expect(page.locator(".project-price")).toContainText("From ₹2.02 crore");
  await page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Prices and plans" }).click();
  // The page glides there. Playwright scrolls by itself when it meets something that still moves, so press once it stands still
  await expect.poll(() => page.evaluate(async () => { const y = scrollY; await new Promise((go) => setTimeout(go, 150)); return y > 0 && y === scrollY; })).toBe(true);
  await expect(page.locator("#home-panel")).toBeInViewport();
  await page.getByRole("tab", { name: /^4 BHK/ }).click();
  await expect(page.locator("#home-panel")).toContainText("₹2.75 crore");
  await expect(page.locator("#home-panel")).toBeInViewport();
  await page.goto("/projects/crown-at-aquaview#visit");
  await expect(enquiry(page).getByRole("heading", { name: "Book a visit" })).toBeVisible();
  await expect(enquiry(page).getByLabel("Project or area")).toHaveValue("Crown at Aquaview");
});

test("a buyer abroad books a video call", async ({ page }) => {
  const name = `Abroad ${test.info().project.name} ${Date.now()}`;
  await page.goto("/guides/buying-from-abroad");
  await page.goto("/#video-call");
  const form = page.locator("#visit form");
  await expect(form.getByRole("button", { name: "Video call" })).toHaveAttribute("aria-pressed", "true");
  await expect(form).toBeInViewport();
  await form.getByLabel("Project or area").selectOption("Srijan Spacia");
  await form.getByLabel("Date").fill("2030-06-20");
  await form.getByLabel("Time of day").selectOption("Evening");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Country code").selectOption("971");
  await form.getByLabel("Mobile number").fill("050 123 4567");
  await form.getByLabel("Budget").selectOption("Not sure yet");
  await form.getByRole("checkbox").check();
  await form.getByRole("button", { name: "Send my request" }).click();
  await expectSent(page.locator("#visit"), name);
  await expect(page.getByText("This is a request, not a confirmed booking.")).toBeVisible();
  await expect(page.locator("main").getByText(/^(visit )?confirmed$/i)).toHaveCount(0);
  expect(await rowOf(page, name)).toMatchObject({ Mobile: "+971501234567", "Visit date": "2030-06-20", "Visit time": "Evening", Need: "Video call", "Project or area": "Srijan Spacia", Source: "Home form" });
});

test("Pune: the total cost of a home, with the EMI", async ({ page }) => {
  await page.goto("/");
  await page.locator("#areas").getByRole("link", { name: /^Pune/ }).click();
  await expect(page).toHaveURL(/\/areas\/pune$/);
  await page.locator("main article").getByRole("link", { name: "Majestique Rhythm County", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Majestique Rhythm County" })).toBeVisible();
  await ready(page);
  const plan = page.getByRole("form", { name: "EMI and full cost" });
  await expect(page.getByTestId("cost-total")).toHaveText("₹69,82,400");
  await expect(page.locator(".project-price")).toContainText("All-inclusive price. Parking and maintenance extra.");
  await expect(page.getByTestId("cost-note")).toContainText("Ask which taxes it covers before you add them again.");
  await plan.getByText("Add taxes and charges").click();
  await plan.getByLabel("Parking and other, ₹").fill("400000");
  await expect(page.getByTestId("cost-total")).toHaveText("₹73,82,400");
  await plan.getByLabel("Your own money, ₹").fill("1482400");
  await plan.getByLabel("Rate, %").fill("8.5");
  await expect(page.getByTestId("emi-monthly")).toHaveText(formatRupees(calculateEmi(5_900_000, 8.5, 20)!.monthly));
  await expect(plan.getByText("Estimate only.")).toBeVisible();
});
