import { expect, test, type Page } from "@playwright/test";

/** A stand-in for Bodygram's SDK, so the flow is tested without spending a real scan. */
const fakeSdk = (status: "success" | "failure") => `
window.BodygramSDK = class {
  constructor(o) { window.__bgInit = o; }
  async scan(o) { window.__bgScan = o; return { front: "data:image/jpeg;base64,AAAA", side: "data:image/jpeg;base64,BBBB" }; }
  async getBodygramScannerPlatformPhotoEstimation(o) {
    window.__bgEstimate = { ...o, front: undefined, side: undefined };
    if (${JSON.stringify(status)} !== "success") return { entry: { id: "scan_x", status: "failure", measurements: null } };
    return { entry: { id: "scan_test", status: "success", measurements: [
      { name: "neckGirth", unit: "mm", value: 392 },
      { name: "acrossBackShoulderWidth", unit: "mm", value: 452 },
      { name: "bustGirth", unit: "mm", value: 987 },
      { name: "waistGirth", unit: "mm", value: 861 },
      { name: "hipGirth", unit: "mm", value: 1002 },
      { name: "outerArmLengthR", unit: "mm", value: 611 },
      { name: "wristGirthR", unit: "mm", value: 171 },
      { name: "backNeckPointToGroundContoured", unit: "mm", value: 1497 },
      { name: "calfGirthR", unit: "mm", value: 380 }
    ] } };
  }
};`;

async function switchedOn(page: Page, status: "success" | "failure" = "success") {
  await page.route("**/api/scan/status", (r) => r.fulfill({ json: { configured: true } }));
  await page.route("**/api/scan/token", (r) => r.fulfill({ json: { token: "tok_test", orgId: "org_test" } }));
  await page.route("https://headless.body2fit.bodygram.com/sdk.umd.js", (r) => r.fulfill({ contentType: "text/javascript", body: fakeSdk(status) }));
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("dibra-consent", JSON.stringify({ analytics: false, at: "2026-12-08" })));
});

test("AI scan: height, weight and age, then the body measures are kept with the order", async ({ page }) => {
  await switchedOn(page);
  await page.goto("/en/order/scan");
  await page.getByLabel("Height").fill("176");
  await page.getByLabel("Weight").fill("78");
  await page.getByLabel("Age").fill("34");
  await page.getByRole("button", { name: "Begin the scan" }).click();
  await expect(page.getByRole("heading", { name: "Your measure is ready." })).toBeVisible();
  await expect(page.getByText("Chest")).toBeVisible();
  await expect(page.getByText("98.5")).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Your measure is ready");

  const sent = await page.evaluate(() => ({ init: (window as never as Record<string, unknown>).__bgInit, est: (window as never as Record<string, unknown>).__bgEstimate }));
  expect(sent.init).toMatchObject({ clientKey: "org_test", locale: "en" });
  expect(sent.est).toMatchObject({ token: "tok_test", height: 1760, weight: 78000, age: 34, gender: "male" });

  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem("dibra-order") || "{}").state);
  expect(kept.scan.cm).toMatchObject({ bustGirth: 98.5, neckGirth: 39, backNeckPointToGroundContoured: 149.5 });
  expect(kept.scan.cm.calfGirthR).toBeUndefined();
  expect(kept.measureMethod).toBe("scan");

  await page.getByRole("link", { name: "Continue" }).first().click();
  await expect(page).toHaveURL(/\/en\/order\/cut/);
});

test("AI scan in Arabic: Arabic digits work and the scanner opens in Arabic", async ({ page }) => {
  await switchedOn(page);
  await page.goto("/ar/order/scan");
  await page.getByLabel("الطول").fill("١٧٦");
  await page.getByLabel("الوزن").fill("٧٢٫٥");
  await page.getByLabel("العمر").fill("٣٤");
  await page.getByRole("button", { name: "ابدأ التصوير" }).click();
  await expect(page.getByRole("heading", { name: "مقاسك جاهز." })).toBeVisible();
  const est = await page.evaluate(() => (window as never as Record<string, unknown>).__bgEstimate);
  expect(est).toMatchObject({ height: 1760, weight: 72500, age: 34 });
  const init = await page.evaluate(() => (window as never as Record<string, unknown>).__bgInit);
  expect(init).toMatchObject({ locale: "ar" });
});

test("AI scan: a failed read says so and keeps the numbers", async ({ page }) => {
  await switchedOn(page, "failure");
  await page.goto("/en/order/scan");
  await page.getByLabel("Height").fill("176");
  await page.getByLabel("Weight").fill("78");
  await page.getByLabel("Age").fill("34");
  await page.getByRole("button", { name: "Begin the scan" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("couldn’t read your measure");
  await expect(page.getByLabel("Height")).toHaveValue("176");
});

test("AI scan: impossible numbers are refused before the camera opens", async ({ page }) => {
  await switchedOn(page);
  await page.goto("/en/order/scan");
  await page.getByLabel("Height").fill("17");
  await page.getByLabel("Weight").fill("78");
  await page.getByLabel("Age").fill("34");
  await page.getByRole("button", { name: "Begin the scan" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("height from 100 to 230");
  expect(await page.evaluate(() => (window as never as Record<string, unknown>).__bgInit)).toBeUndefined();
});

test("AI scan without Bodygram keys on the server: the page says it is not on yet", async ({ page }) => {
  // No mocks: the local server has no BODYGRAM_* values, so the real status route answers "not configured".
  await page.goto("/en/order/scan");
  await expect(page.locator("main").getByRole("alert")).toContainText("isn’t switched on yet");
  await expect(page.getByRole("button", { name: "Begin the scan" })).toBeDisabled();
  const token = await page.evaluate(async () => (await fetch("/api/scan/token", { method: "POST" })).status);
  expect(token).toBe(503);
});
