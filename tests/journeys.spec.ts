import { expect, test } from "@playwright/test";
import { calculateEmi } from "../lib/emi";
import { formatRupees } from "../lib/format";
import { assistant, asVisitor, isPhone, openAssistant, ready, rowOf, say } from "./helpers";

// Four buyers, from the first screen to the end.
test.beforeEach(({ page }) => asVisitor(page));

test("₹60 lakh in Madhyamgram: finder, project page, visit request", async ({ page }) => {
  const name = `Madhyamgram ${test.info().project.name} ${Date.now()}`;
  await page.goto("/");
  const finder = page.locator("[data-finder]");
  if (isPhone(page)) {
    await page.locator("section").first().getByRole("link", { name: "Find my home" }).click();
    for (const option of ["To live in", "North Kolkata", "2 BHK", "Up to ₹60 lakh", "Within 3 months"]) await finder.getByRole("button", { name: option }).click();
  } else {
    await page.getByLabel("Area", { exact: true }).selectOption({ label: "North Kolkata (Madhyamgram)" });
    await page.getByLabel("Homes", { exact: true }).selectOption({ label: "2 BHK" });
    await page.getByLabel("Budget", { exact: true }).first().selectOption({ label: "Up to ₹60 lakh" });
    await page.getByRole("form", { name: "Find a home" }).getByRole("button", { name: "Find my home" }).click();
  }
  await expect(finder.getByRole("heading", { name: "This home fits best" })).toBeVisible();
  await expect(finder.locator("[data-result]")).toHaveCount(1);
  await expect(finder).toContainText("2 BHK from ₹48 lakh");
  await expect(finder).toContainText("2 BHK starts at ₹48 lakh, inside your budget.");
  await expect(finder.locator("input"), "no phone number is asked for").toHaveCount(0);

  await finder.getByRole("link", { name: "View home" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "DTC Good Earth" })).toBeVisible();
  await expect(finder).toHaveCount(0);
  const form = page.locator("#visit form");
  await page.locator("main").getByRole("link", { name: "Book a visit" }).first().click();
  await expect(form.getByLabel("Budget"), "the budget is already filled in").toHaveValue("Up to ₹60 lakh");
  await form.getByLabel("Date").fill("2030-06-15");
  await form.getByLabel("Time of day").selectOption("Afternoon");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Mobile number").fill("98300 12345");
  await form.getByRole("checkbox", { name: /may call or message me/ }).check();
  await form.getByRole("button", { name: "Send my request" }).click();
  await expect(page.getByText("Request sent")).toBeVisible({ timeout: 12_000 });
  await expect(page.locator("#visit").getByText(/^Site visit, DTC Good Earth, /)).toBeVisible();
  expect(await rowOf(page, name)).toMatchObject({ "Project or area": "DTC Good Earth", Budget: "Up to ₹60 lakh", "Visit date": "2030-06-15", "Visit time": "Site visit, Afternoon", Form: "project-enquiry" });
});

test("₹2.5 crore near Sector V: ask the assistant, then visit from the price bar", async ({ page }) => {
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
  await page.getByRole("button", { name: "4 BHK + 3T" }).click();
  await expect(page.getByRole("list", { name: "Floor plans of Crown at Aquaview" }).getByText("Tower T4. Unit B, 4 BHK + 3T")).toBeVisible();
  const bar = page.locator("[data-pricebar]");
  await expect(bar).toBeVisible();
  await expect(bar).toContainText("From ₹2.02 crore");
  await bar.getByRole("link", { name: "Book a visit" }).click();
  await expect(page.getByRole("heading", { name: "Visit Crown at Aquaview" })).toBeInViewport();
});

test("a buyer abroad books a video call", async ({ page }) => {
  const name = `Abroad ${test.info().project.name} ${Date.now()}`;
  await page.goto("/");
  await page.locator('[data-panel="abroad"]').getByRole("link", { name: "Book a video call" }).click();
  const form = page.locator("#visit form");
  await expect(form.getByRole("radio", { name: "Video call" })).toBeChecked();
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
  await expect(page.getByText("Request sent")).toBeVisible({ timeout: 12_000 });
  await expect(page.getByText("This is a request, not a confirmed booking.")).toBeVisible();
  await expect(page.locator("main").getByText(/^(visit )?confirmed$/i)).toHaveCount(0);
  expect(await rowOf(page, name)).toMatchObject({ Mobile: "+971501234567", "Visit date": "2030-06-20", "Visit time": "Video call, Evening", Form: "home-visit" });
});

test("Pune: the total cost of a home, with the EMI", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Pune", exact: true }).click();
  await expect(page).toHaveURL(/area=pune/);
  await page.locator("main article").getByRole("link", { name: "Majestique Rhythm County" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Majestique Rhythm County" })).toBeVisible();
  await ready(page);
  const plan = page.getByRole("form", { name: "Full cost and EMI" });
  await expect(page.getByTestId("cost-total")).toHaveText("₹69,82,400");
  await expect(page.getByTestId("cost-note")).toContainText("All-inclusive price. Parking and maintenance extra.");
  await plan.getByLabel("Parking", { exact: true }).fill("300000");
  await plan.getByLabel("Other charges", { exact: true }).fill("100000");
  await expect(page.getByTestId("cost-total")).toHaveText("₹73,82,400");
  await plan.getByLabel("Your own money").fill("1482400");
  await plan.getByLabel("Interest, % a year").fill("8.5");
  await expect(page.getByTestId("emi-monthly")).toHaveText(formatRupees(calculateEmi(5_900_000, 8.5, 20)!.monthly));
  await expect(plan.getByText("Estimate only.")).toBeVisible();
});
