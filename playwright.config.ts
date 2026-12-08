import { defineConfig, devices } from "@playwright/test";

/** E2E: `npm run e2e`. Uses the production build on port 3100. Set PW_CHROME to a local Chrome path if browsers are not installed. */
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  use: { baseURL: "http://localhost:3100", ...(process.env.PW_CHROME ? { launchOptions: { executablePath: process.env.PW_CHROME } } : {}) },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: { command: "npm run start -- -p 3100", url: "http://localhost:3100/en", reuseExistingServer: true, timeout: 120_000 },
});
