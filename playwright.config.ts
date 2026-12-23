import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 90000,
  use: {
    baseURL: "http://localhost:3001",
    channel: process.env.CI ? undefined : "chrome",
  },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3001",
    url: "http://localhost:3001",
    reuseExistingServer: false,
  },
});
