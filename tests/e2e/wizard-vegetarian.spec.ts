import { test, expect } from "@playwright/test";

test("vegetarian senior couple, Lisbon, relaxed", async ({ page }) => {
  await page.goto("/plan");

  await page.getByRole("button", { name: /add destination/i }).click();
  await page.getByLabel("Destination").fill("Lisbon, Portugal");
  await page.getByLabel("Nights at destination 1").fill("4");
  await page.getByLabel(/total days/i).fill("4");
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByRole("button", { name: /add traveler/i }).click();
  await page.getByLabel("Traveler 1").click();
  await page.getByRole("option", { name: /senior/i }).click();
  await page.getByLabel("Traveler 2").click();
  await page.getByRole("option", { name: /senior/i }).click();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByLabel(/amount/i).fill("2500");
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByText("Relaxed", { exact: true }).click();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByLabel("Vegetarian").click();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByRole("button", { name: /generate itinerary/i }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lisbon", { timeout: 30_000 });

  // First meal activity should advertise vegetarian flag.
  await expect(page.getByText(/vegetarian/i).first()).toBeVisible();
});
