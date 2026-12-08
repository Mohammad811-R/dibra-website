import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dibra-consent", JSON.stringify({ analytics: false, at: "2026-12-08" })));
});

test("Footer links to the questions, returns, terms and privacy pages", async ({ page }) => {
  await page.goto("/en");
  const foot = page.locator("footer");
  await expect(foot.getByRole("link", { name: "Questions" })).toHaveAttribute("href", "/en/faq");
  await expect(foot.getByRole("link", { name: "Returns and alterations" })).toHaveAttribute("href", "/en/returns");
  await expect(foot.getByRole("link", { name: "Terms", exact: true })).toHaveAttribute("href", "/en/terms");
  await expect(foot.getByRole("link", { name: "Privacy", exact: true })).toHaveAttribute("href", "/en/privacy");
});

test("Arabic questions page: an answer opens, and search engines get the questions", async ({ page }) => {
  await page.goto("/ar/faq");
  await expect(page.getByRole("heading", { level: 1, name: "الأسئلة الشائعة" })).toBeVisible();
  const first = page.locator(".faq details").first();
  await expect(first).not.toHaveAttribute("open", "");
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
  await expect(first.getByRole("link", { name: "اختر طريقة المقاس" })).toHaveAttribute("href", "/ar/order/measure");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) || "{}");
  expect(ld["@type"]).toBe("FAQPage");
  expect(ld.mainEntity).toHaveLength(12);
});

test("Returns, terms and account deletion pages", async ({ page }) => {
  await page.goto("/en/returns");
  await expect(page.getByRole("heading", { level: 1, name: "Returns and alterations" })).toBeVisible();
  await page.goto("/ar/terms");
  await expect(page.getByRole("heading", { level: 1, name: "الشروط والأحكام" })).toBeVisible();
  await page.goto("/en/account/delete");
  await expect(page.getByRole("link", { name: "Ask on WhatsApp" })).toHaveAttribute("href", /wa\.me\/966548256495\?text=Please%20delete/);
  await expect(page.getByRole("link", { name: "Ask by email" })).toHaveAttribute("href", /^mailto:hello@dibra\.com\?subject=/);
  await page.goto("/en/account");
  await expect(page.getByRole("link", { name: "Delete my account" })).toHaveAttribute("href", "/en/account/delete");
});

test("Home offers the name inside the collar, with its photo and price", async ({ page }) => {
  await page.goto("/ar");
  const s = page.locator("#collar");
  await expect(s.getByRole("heading", { level: 2, name: "اسمك داخل الياقة." })).toBeVisible();
  await expect(s).toContainText("بـ 25 ريال");
  await expect(s.getByRole("img")).toBeVisible();
  await expect(s.getByRole("link", { name: "ابدأ ثوبك" })).toHaveAttribute("href", "/ar/order");
  // Photos come through the image optimiser at quality 90.
  const src = await page.locator("#collar img").getAttribute("src");
  expect(src).toContain("q=90");
});

test("The details step shows the collar photo beside the name field", async ({ page }) => {
  await page.goto("/en/order/details");
  await expect(page.getByRole("img", { name: "The name Faisal embroidered inside a collar" })).toBeVisible();
  await expect(page.getByLabel("Name inside the collar")).toBeVisible();
});
