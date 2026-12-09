import { readFileSync } from "node:fs";
import { createServerClient } from "@supabase/ssr";
import { expect, test } from "@playwright/test";

const MAILPIT_URL = "http://127.0.0.1:54324";

function readAppEnv(): Record<string, string> {
  return Object.fromEntries(
    readFileSync(".env.local", "utf8")
      .split("\n")
      .filter((line) => line.includes("="))
      .map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
  );
}

async function requestMagicLinkCallback(baseURL: string) {
  const env = readAppEnv();
  const jar = new Map<string, string>();
  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => [...jar].map(([name, value]) => ({ name, value })),
      setAll: (cookies) => cookies.forEach(({ name, value }) => jar.set(name, value)),
    },
  });
  const email = `e2e-callback-${Date.now()}@saa-mock.test`;
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${baseURL}/auth/callback` } });
  if (error) throw error;

  await expect
    .poll(async () => (await (await fetch(`${MAILPIT_URL}/api/v1/search?query=to:${encodeURIComponent(email)}`)).json()).messages_count)
    .toBeGreaterThan(0);
  const search = await (await fetch(`${MAILPIT_URL}/api/v1/search?query=to:${encodeURIComponent(email)}`)).json();
  const message = await (await fetch(`${MAILPIT_URL}/api/v1/message/${search.messages[0].ID}`)).json();
  const verifyMatch = String(message.Text).match(/https?:\/\/\S+verify\S+/);
  if (!verifyMatch) throw new Error("Magic link email has no verify link");
  const verifyLink = verifyMatch[0].replace(/&amp;/g, "&");
  const verify = await fetch(verifyLink, { redirect: "manual" });

  return { callbackUrl: verify.headers.get("location") ?? "", pkceCookies: [...jar] };
}

test.describe("auth callback", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("exchanges the code and lands signed in on the homepage of the same host", async ({ page, context, baseURL }) => {
    const origin = new URL(baseURL!);
    const { callbackUrl, pkceCookies } = await requestMagicLinkCallback(origin.origin);
    expect(callbackUrl).toContain("/auth/callback?code=");
    await context.addCookies(pkceCookies.map(([name, value]) => ({ name, value, domain: origin.hostname, path: "/" })));

    await page.goto(callbackUrl);

    await expect(page).toHaveURL(`${origin.origin}/`);
    await expect(page.getByTestId("profile-menu-trigger")).toBeVisible();
  });
});
