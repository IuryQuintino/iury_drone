import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3325";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 45000,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3325",
    url: baseURL,
    timeout: 60000,
    reuseExistingServer: false,
  },
});
