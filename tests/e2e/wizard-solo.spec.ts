import { test, expect } from "@playwright/test";

test("solo adult, moderate, no diet — wizard → itinerary → edit → pdf", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /plan a trip/i }).click();

  // Step 1: add Tokyo
  await page.getByRole("button", { name: /add destination/i }).click();
  await page.getByLabel("Destination").fill("Tokyo, Japan");
  await page.getByLabel("Nights at destination 1").fill("5");
  await page.getByLabel(/total days/i).fill("5");
  await page.getByRole("button", { name: /next/i }).click();

  // Step 2: 1 traveler, adult (default)
  await expect(page.getByText("1 traveler")).toBeVisible();
  await page.getByRole("button", { name: /next/i }).click();

  // Step 3: 2000 USD
  await page.getByLabel(/amount/i).fill("2000");
  await page.getByRole("button", { name: /next/i }).click();

  // Step 4: moderate
  await page.getByText("Moderate", { exact: true }).click();
  await page.getByRole("button", { name: /next/i }).click();

  // Step 5: no diet
  await page.getByRole("button", { name: /next/i }).click();

  // Step 6: generate
  await page.getByRole("button", { name: /generate itinerary/i }).click();

  // Loading → itinerary
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tokyo", { timeout: 30_000 });
  await expect(page.getByRole("tab", { name: /day 1/i })).toBeVisible();

  // Edit an activity time
  await page.getByRole("button", { name: /^actions for/i }).first().click();
  await page.getByRole("menuitem", { name: /edit time/i }).click();
  await page.getByLabel("Start").fill("10:00");
  await page.getByLabel("End").fill("12:00");
  await page.getByRole("button", { name: /^save$/i }).click();

  // Trigger PDF download (don't wait for completion in CI; just assert the click works)
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /export pdf/i }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/itinerary.*\.pdf/);
});
