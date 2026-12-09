import { expect, test } from "@playwright/test";

test.describe("canonical host", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("opening /login on localhost moves to the configured site host without a redirect loop", async ({ page, baseURL }) => {
    const site = new URL(baseURL!);
    const response = await page.goto(`http://localhost:${site.port}/login?error=auth`);

    expect(response?.status()).toBeLessThan(400);
    await expect(page).toHaveURL(`${site.origin}/login?error=auth`);
    await expect(page.getByRole("button", { name: /LOGIN With Google/i })).toBeVisible();
  });

  test("protected pages opened on localhost end on the site host login page", async ({ page, baseURL }) => {
    const site = new URL(baseURL!);
    await page.goto(`http://localhost:${site.port}/`);

    await expect(page).toHaveURL(`${site.origin}/login`);
  });
});
