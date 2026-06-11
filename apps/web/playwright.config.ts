import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://localhost:3105",
  },
  webServer: {
    command: "pnpm exec next start -p 3105",
    url: "http://localhost:3105/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 90_000,
  },
});
