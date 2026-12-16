import { expect, test } from "@playwright/test";

test.describe("after launch (SITE_LAUNCH_AT unset)", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("/prelaunch redirects to / and the rest of the site is open", async ({ request, baseURL }) => {
    const prelaunch = await request.get("/prelaunch", { maxRedirects: 0 });
    expect(prelaunch.status()).toBe(307);
    expect(new URL(prelaunch.headers().location, baseURL).pathname).toBe("/");

    const login = await request.get("/login", { maxRedirects: 0 });
    expect(login.status()).toBe(200);
  });
});
