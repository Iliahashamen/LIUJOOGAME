const { defineConfig, devices } = require("@playwright/test");

// GAME_ROOT=dir tests another checkout, GAME_URL=https://... tests a site that is already running.
const PORT = Number(process.env.PORT || 4173);
const URL = process.env.GAME_URL || `http://127.0.0.1:${PORT}/`;

module.exports = defineConfig({
  testDir: "tests/e2e",
  timeout: 120000,
  fullyParallel: true,
  workers: process.env.CI ? 4 : undefined,
  retries: 0,
  use: {
    baseURL: URL,
    trace: "off",
    screenshot: "only-on-failure",
    serviceWorkers: "block",
  },
  webServer: process.env.GAME_URL ? undefined : {
    command: `node tests/shots/serve.js --port ${PORT}`,
    url: URL,
    reuseExistingServer: !process.env.CI && !process.env.GAME_ROOT,
    timeout: 30000,
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "laptop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
