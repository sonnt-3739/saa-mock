import { expect, test, type Page } from "@playwright/test";
import { PRELAUNCH_E2E_LAUNCH_AT } from "../playwright.prelaunch.config";

const LAUNCH_MS = new Date(PRELAUNCH_E2E_LAUNCH_AT).getTime();
const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;

async function openAt(page: Page, msBeforeLaunch: number) {
  await page.clock.install({ time: LAUNCH_MS - msBeforeLaunch });
  await page.goto("/prelaunch");
}

test.describe("before launch, every route is locked", () => {
  for (const path of ["/", "/login", "/auth/callback?code=abc", "/sun-kudos", "/awards-information", "/prelaunchx"]) {
    test(`${path} redirects to /prelaunch`, async ({ request, baseURL }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expect(new URL(response.headers().location, baseURL).pathname).toBe("/prelaunch");
      expect(response.headers()["cache-control"]).toContain("no-store");
    });
  }

  test("/prelaunch is served without a session", async ({ request }) => {
    const response = await request.get("/prelaunch", { maxRedirects: 0 });
    expect(response.status()).toBe(200);
  });
});

test.describe("prelaunch countdown", () => {
  test("shows the Vietnamese title and the remaining days, hours and minutes", async ({ page }) => {
    await openAt(page, DAY_MS + 2 * HOUR_MS + 3 * MINUTE_MS + 30_000);
    await expect(page.getByRole("heading", { level: 1, name: "Sự kiện sẽ bắt đầu sau" })).toBeVisible();
    await expect(page.getByTestId("prelaunch-days")).toHaveText("01");
    await expect(page.getByTestId("prelaunch-hours")).toHaveText("02");
    await expect(page.getByTestId("prelaunch-minutes")).toHaveText("03");
    await expect(page.getByText("DAYS", { exact: true })).toBeVisible();
    await expect(page.getByText("HOURS", { exact: true })).toBeVisible();
    await expect(page.getByText("MINUTES", { exact: true })).toBeVisible();
  });

  test("updates as time passes", async ({ page }) => {
    await openAt(page, 5 * MINUTE_MS + 30_000);
    await expect(page.getByTestId("prelaunch-minutes")).toHaveText("05");
    await page.clock.runFor(MINUTE_MS);
    await expect(page.getByTestId("prelaunch-minutes")).toHaveText("04");
  });

  test("caps days at 99", async ({ page }) => {
    await openAt(page, 200 * DAY_MS);
    await expect(page.getByTestId("prelaunch-days")).toHaveText("99");
  });

  test("uses the English title when NEXT_LOCALE=en", async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "NEXT_LOCALE", value: "en", url: baseURL! }]);
    await openAt(page, HOUR_MS);
    await expect(page.getByRole("heading", { level: 1, name: "Event starts in" })).toBeVisible();
  });

  test("navigates to / when the countdown reaches zero", async ({ page }) => {
    await openAt(page, 3_000);
    await expect(page.getByTestId("prelaunch-minutes")).toHaveText("00");
    const navigation = page.waitForRequest((r) => r.isNavigationRequest() && new URL(r.url()).pathname === "/");
    await page.clock.runFor(5_000);
    await navigation;
  });
});
