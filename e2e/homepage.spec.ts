import { expect, test, type Page } from "@playwright/test";
import { E2E_EVENT_START_AT } from "../playwright.config";
import { formatEventDate } from "../src/lib/event/event-config";
import { signInTestUser } from "./sign-in-test-user";

const STORAGE_STATE = "e2e/.auth/user.json";
const EVENT_START_MS = new Date(E2E_EVENT_START_AT).getTime();
const AWARDS = [
  ["top-talent", "Top Talent"],
  ["top-project", "Top Project"],
  ["top-project-leader", "Top Project Leader"],
  ["best-manager", "Best Manager"],
  ["signature-2025-creator", "Signature 2025 - Creator"],
  ["mvp", "MVP (Most Valuable Person)"],
] as const;
const PLACEHOLDERS = ["/awards-information", "/sun-kudos", "/standards", "/profile", "/rules", "/kudos/new"];

const pathOf = (page: Page) => () => new URL(page.url()).pathname;

test.describe("routing (signed out)", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("GET / redirects to /login", async ({ page }) => {
    await page.goto("/");
    await expect.poll(pathOf(page)).toBe("/login");
  });
});

test.describe("homepage (signed in)", () => {
  test.use({ storageState: STORAGE_STATE });

  test("signed-in GET /login redirects to /", async ({ page }) => {
    await page.goto("/login");
    await expect.poll(pathOf(page)).toBe("/");
  });

  test("header navigation and logo", async ({ page }) => {
    await page.goto("/");
    const header = page.locator("header");
    const nav = header.getByRole("navigation", { name: "Primary" });
    const about = nav.getByRole("link", { name: "About SAA 2025" });
    await expect(about).toHaveAttribute("href", "/");
    await expect(about).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: "Awards Information" })).toHaveAttribute("href", "/awards-information");
    await expect(nav.getByRole("link", { name: "Sun* Kudos" })).toHaveAttribute("href", "/sun-kudos");
    await expect(header.getByRole("link", { name: "Sun* Annual Awards 2025" })).toHaveAttribute("href", "/");
  });

  test("notification panel shows the empty state", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("notification-trigger").click();
    const dialog = page.getByRole("dialog", { name: "Thông báo" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Chưa có thông báo nào");
  });

  test("language switcher switches to EN and sets NEXT_LOCALE", async ({ page, context }) => {
    await page.goto("/");
    await page.getByTestId("language-switcher").click();
    await page.getByRole("menuitem", { name: "EN" }).click();
    await expect(page.getByRole("heading", { name: "Award System" })).toBeVisible();
    await expect
      .poll(async () => (await context.cookies()).find((c) => c.name === "NEXT_LOCALE")?.value)
      .toBe("en");
  });

  test("profile menu offers Profile and Logout", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("profile-menu-trigger").click();
    await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Logout" })).toBeVisible();
  });

  test("hero: key visual, event info and CTAs", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: "Root Further" }).first()).toBeVisible();
    await expect(page.getByText(formatEventDate(new Date(EVENT_START_MS)))).toBeVisible();
    await expect(page.getByText("Âu Cơ Art Center")).toBeVisible();
    await expect(page.getByText("Tường thuật trực tiếp qua sóng Livestream")).toBeVisible();
    await expect(page.getByRole("link", { name: /ABOUT AWARDS/ })).toHaveAttribute("href", "/awards-information");
    await expect(page.getByRole("link", { name: /ABOUT KUDOS/ })).toHaveAttribute("href", "/sun-kudos");
  });

  test("awards section lists six cards with detail links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Hệ thống giải thưởng" })).toBeVisible();
    for (const [slug, title] of AWARDS) {
      const card = page.getByTestId(`award-card-${slug}`);
      await expect(card).toContainText(title);
      await expect(card.getByRole("link", { name: /Chi tiết/ })).toHaveAttribute(
        "href",
        `/awards-information#${slug}`,
      );
    }
  });

  test("kudos promo block", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Sun* Kudos" })).toBeVisible();
    await expect(page.getByTestId("kudos-promo").getByRole("link", { name: /Chi tiết/ })).toHaveAttribute(
      "href",
      "/sun-kudos",
    );
  });

  test("footer navigation and copyright", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("navigation", { name: "Footer" });
    await expect(footer.getByRole("link", { name: "About SAA 2025" })).toHaveAttribute("href", "/");
    await expect(footer.getByRole("link", { name: "Awards Information" })).toHaveAttribute("href", "/awards-information");
    await expect(footer.getByRole("link", { name: "Sun* Kudos" })).toHaveAttribute("href", "/sun-kudos");
    await expect(footer.getByRole("link", { name: "Tiêu chuẩn chung" })).toHaveAttribute("href", "/standards");
    await expect(page.getByText("Bản quyền thuộc về Sun* © 2025")).toBeVisible();
  });

  test("floating widget opens and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("widget-trigger").click();
    const rules = page.getByRole("link", { name: "Thể lệ" });
    const write = page.getByRole("link", { name: "Viết KUDOS" });
    await expect(rules).toHaveAttribute("href", "/rules");
    await expect(write).toHaveAttribute("href", "/kudos/new");
    await expect(rules).toBeVisible();
    await expect(write).toBeVisible();
    await page.getByRole("button", { name: "Đóng" }).click();
    await expect(rules).not.toBeVisible();
    await expect(write).not.toBeVisible();
  });

  for (const path of PLACEHOLDERS) {
    test(`placeholder page ${path} renders`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }
});

test.describe("countdown", () => {
  test.use({ storageState: STORAGE_STATE });

  test("counts down to the event start and ticks", async ({ page }) => {
    await page.clock.install({ time: EVENT_START_MS - (7 * 24 * 60 + 8 * 60 + 30) * 60_000 });
    await page.goto("/");
    await expect(page.getByText("Coming soon")).toBeVisible();
    await expect(page.getByTestId("countdown-days")).toHaveText("07");
    await expect(page.getByTestId("countdown-hours")).toHaveText("08");
    await expect(page.getByTestId("countdown-minutes")).toHaveText("30");
    await page.clock.runFor(60_000);
    await expect(page.getByTestId("countdown-minutes")).toHaveText("29");
  });

  test("shows zeros and hides Coming soon after the event start", async ({ page }) => {
    await page.clock.install({ time: EVENT_START_MS + 60 * 60_000 });
    await page.goto("/");
    await expect(page.getByTestId("countdown-days")).toHaveText("00");
    await expect(page.getByTestId("countdown-hours")).toHaveText("00");
    await expect(page.getByTestId("countdown-minutes")).toHaveText("00");
    await expect(page.getByText("Coming soon")).not.toBeVisible();
  });
});

test.describe("logout", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("Logout ends the session and / redirects to /login", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL });
    await context.addCookies(await signInTestUser("e2e-logout@saa-mock.test"));
    const page = await context.newPage();
    await page.goto("/");
    await page.getByTestId("profile-menu-trigger").click();
    await page.getByRole("menuitem", { name: "Logout" }).click();
    await expect.poll(pathOf(page)).toBe("/login");
    await page.goto("/");
    await expect.poll(pathOf(page)).toBe("/login");
    await context.close();
  });
});
