import { defineConfig, devices } from "@playwright/test";

const chromium = { ...devices["Desktop Chrome"] };
const webkit = { ...devices["Desktop Safari"] };
const phone = { hasTouch: true, isMobile: true, deviceScaleFactor: 2 };

export default defineConfig({
  testDir: "tests",
  outputDir: "test-results",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: [["line"]],
  use: { baseURL: "http://localhost:3100", trace: "off" },
  projects: [
    { name: "chromium-360", use: { ...chromium, ...phone, viewport: { width: 360, height: 780 } } },
    { name: "chromium-390", use: { ...chromium, ...phone, viewport: { width: 390, height: 844 } } },
    { name: "chromium-768", use: { ...chromium, hasTouch: true, viewport: { width: 768, height: 1024 } } },
    { name: "chromium-1440", use: { ...chromium, viewport: { width: 1440, height: 900 } } },
    { name: "webkit-360", use: { ...webkit, ...phone, viewport: { width: 360, height: 780 } } },
    { name: "webkit-390", use: { ...webkit, ...phone, viewport: { width: 390, height: 844 } } },
    { name: "webkit-768", use: { ...webkit, hasTouch: true, viewport: { width: 768, height: 1024 } } },
    { name: "webkit-1440", use: { ...webkit, viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    { command: "node tests/mock-sheet.mjs", url: "http://127.0.0.1:4010", reuseExistingServer: true },
    {
      command: "npx next start -p 3100",
      url: "http://localhost:3100",
      reuseExistingServer: true,
      env: { LEAD_WEBHOOK_URL: "http://127.0.0.1:4010/exec", LEAD_WEBHOOK_SECRET: "test-secret-for-the-mock-sheet" },
    },
  ],
});
