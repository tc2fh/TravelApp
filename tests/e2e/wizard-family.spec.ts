import { test, expect } from "@playwright/test";

test("family with kids, relaxed pace, Rome", async ({ page }) => {
  await page.goto("/plan");

  await page.getByRole("button", { name: /add destination/i }).click();
  await page.getByLabel("Destination").fill("Rome, Italy");
  await page.getByLabel("Nights at destination 1").fill("7");
  await page.getByLabel(/total days/i).fill("7");
  await page.getByRole("button", { name: /next/i }).click();

  // 4 travelers: 2 adults + 2 kids
  await page.getByRole("button", { name: /add traveler/i }).click();
  await page.getByRole("button", { name: /add traveler/i }).click();
  await page.getByRole("button", { name: /add traveler/i }).click();

  // Set bands: leave 1+2 as adult, set 3+4 to child
  await page.getByLabel("Traveler 3").click();
  await page.getByRole("option", { name: /child/i }).click();
  await page.getByLabel("Traveler 4").click();
  await page.getByRole("option", { name: /child/i }).click();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByLabel(/amount/i).fill("4000");
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByText("Relaxed", { exact: true }).click();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByRole("button", { name: /skip/i }).click();
  await page.getByRole("button", { name: /generate itinerary/i }).click();

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Rome", { timeout: 30_000 });
  // 7 day tabs
  for (let i = 1; i <= 7; i++) {
    await expect(page.getByRole("tab", { name: new RegExp(`day ${i}`, "i") })).toBeVisible();
  }
});
