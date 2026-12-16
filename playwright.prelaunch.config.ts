import { defineConfig, devices } from "@playwright/test";

const PORT = 3101;
const baseURL = `http://127.0.0.1:${PORT}`;
export const PRELAUNCH_E2E_LAUNCH_AT = "2099-01-01T00:00:00+07:00";

export default defineConfig({
  testDir: "./e2e",
  testMatch: /prelaunch\.spec\.ts/,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure", ...devices["Desktop Chrome"], viewport: { width: 1512, height: 1077 } },
  webServer: {
    command: `pnpm build && pnpm exec next start -H 127.0.0.1 -p ${PORT}`,
    url: `${baseURL}/prelaunch`,
    reuseExistingServer: false,
    timeout: 300_000,
    env: { SITE_LAUNCH_AT: PRELAUNCH_E2E_LAUNCH_AT, NEXT_PUBLIC_SITE_URL: baseURL },
  },
});
