import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Skip the consent banner so it does not cover the sticky bar.
  await page.addInitScript(() => localStorage.setItem("dibra-consent", JSON.stringify({ analytics: false, at: "2026-12-08" })));
});

test("English: order a thobe from the cut to the making page", async ({ page }) => {
  await page.goto("/en/order");
  await page.getByRole("link", { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/en\/order\/measure/);
  await page.goto("/en/order/cut");
  await page.getByRole("link", { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/en\/order\/details/);
  await page.getByRole("link", { name: /continue/i }).click();
  await expect(page).toHaveURL(/\/en\/order\/cloth/);
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page).toHaveURL(/\/en\/bag/);
  await page.getByRole("link", { name: /checkout/i }).click();
  await page.getByLabel(/full name/i).fill("Abdulaziz");
  await page.getByLabel(/mobile/i).fill("5 1234 5678");
  await page.getByRole("button", { name: /^Pay SAR/ }).click();
  await expect(page).toHaveURL(/\/en\/order\/received/);
  await expect(page.getByRole("heading", { level: 1, name: "Received, with thanks." })).toBeVisible();
});

test("Arabic: the cloth library opens a close-up and starts an order with that cloth", async ({ page }) => {
  await page.goto("/ar/cloth");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.locator(".c-card").nth(2).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").locator(".wbtn").click();
  await expect(page).toHaveURL(/\/ar\/order\/?$/);
  const cloth = await page.evaluate(() => JSON.parse(localStorage.getItem("dibra-order") || "{}").state?.cloth);
  expect(cloth).toBe("ivory-cotton");
});

test("Family book: renew a son's measure", async ({ page }) => {
  await page.goto("/en/family");
  await page.locator("#faisal").getByRole("button", { name: "Renew his measure" }).click();
  await expect(page).toHaveURL(/\/en\/order\/measure/);
});

test("Cookie banner: reject keeps only essential", async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto("http://localhost:3100/en");
  await page.getByRole("button", { name: "Reject non-essential" }).click();
  const c = await page.evaluate(() => JSON.parse(localStorage.getItem("dibra-consent") || "{}"));
  expect(c.analytics).toBe(false);
  await page.close();
});
