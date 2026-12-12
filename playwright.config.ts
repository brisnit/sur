import { defineConfig, devices } from "@playwright/test";

/**
 * E2E + accessibility. By default builds nothing: point PLAYWRIGHT_BASE_URL at a running server
 * (npm run dev / npm start), or let Playwright start `npm start` on :3000 after `npm run build`.
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: { baseURL, reducedMotion: "reduce", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } }, testIgnore: /screens\.spec/ },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } }, testIgnore: /screens\.spec/ },
    { name: "screens", testMatch: /screens\.spec/, use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : { command: "npm start", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
