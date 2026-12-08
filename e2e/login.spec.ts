import { expect, test } from "@playwright/test";

const AUTHORIZE_URL = "http://127.0.0.1:54321/auth/v1/authorize**";

test.describe("/login", () => {
  test("renders the login screen in Vietnamese by default", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByRole("img", { name: "Root Further" })).toBeVisible();
    await expect(page.getByText("Bắt đầu hành trình của bạn cùng SAA 2025.")).toBeVisible();
    await expect(page.getByText("Đăng nhập để khám phá!")).toBeVisible();

    const google = page.getByRole("button", { name: /LOGIN With Google/i });
    await expect(google).toBeVisible();
    await expect(google).toBeEnabled();

    await expect(page.getByTestId("language-switcher")).toContainText("VN");
    await expect(page.getByText("Bản quyền thuộc về Sun* © 2025")).toBeVisible();
    await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  });

  test("clicking the Google button starts Google OAuth", async ({ page }) => {
    let authorizeUrl = "";
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });

    await page.route(AUTHORIZE_URL, async (route) => {
      authorizeUrl = route.request().url();
      await gate;
      await route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body>oauth stub</body></html>",
      });
    });

    await page.goto("/login");
    const google = page.getByRole("button", { name: /LOGIN With Google/i });
    await google.click();

    await expect(google).toBeDisabled();
    release();

    await page.waitForURL(AUTHORIZE_URL);
    const url = new URL(authorizeUrl || page.url());
    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("redirect_to")).toContain("/auth/callback");
  });

  test("shows the auth error alert for ?error=auth", async ({ page }) => {
    await page.goto("/login?error=auth");

    await expect(page.getByRole("main").getByRole("alert")).toHaveText("Đăng nhập không thành công. Vui lòng thử lại.");
  });

  test("switches language to EN and persists it in NEXT_LOCALE", async ({ page, context }) => {
    await page.goto("/login");

    await page.getByTestId("language-switcher").click();
    await page.getByRole("menuitem", { name: "EN" }).click();

    await expect(page.getByText("Start your journey with SAA 2025.")).toBeVisible();
    await expect(page.getByText("Log in to explore!")).toBeVisible();
    await expect(page.getByText("Copyright belongs to Sun* © 2025")).toBeVisible();
    await expect(page.getByTestId("language-switcher")).toContainText("EN");

    await expect
      .poll(async () => (await context.cookies()).find((c) => c.name === "NEXT_LOCALE")?.value)
      .toBe("en");

    await page.reload();
    await expect(page.getByText("Start your journey with SAA 2025.")).toBeVisible();
    await expect(page.getByTestId("language-switcher")).toContainText("EN");
  });
});

test.describe("auth redirects", () => {
  test("signed-out /todo redirects to /login", async ({ page }) => {
    await page.goto("/todo");

    await expect.poll(() => new URL(page.url()).pathname).toBe("/login");
  });

  test("/auth/callback without code redirects to /login?error=auth and shows the alert", async ({ page }) => {
    await page.goto("/auth/callback");

    await expect.poll(() => {
      const u = new URL(page.url());
      return `${u.pathname}${u.search}`;
    }).toBe("/login?error=auth");
    await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  });
});
