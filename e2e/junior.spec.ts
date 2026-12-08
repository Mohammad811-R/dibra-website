import { expect, test } from "@playwright/test";

test("A son's thobe costs 30% less (Al-Eid 520 -> 365)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dibra-consent", JSON.stringify({ analytics: false, at: "2026-12-08" })));
  await page.goto("/en/order?cut=eid");
  await page.getByRole("button", { name: "My son" }).click();
  await page.goto("/en/order/cut");
  await expect(page.locator(".o-cut", { hasText: "Al-Eid" })).toContainText("365");
});
