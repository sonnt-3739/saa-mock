import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { BrowserContext } from "@playwright/test";

export const DEFAULT_TEST_EMAIL = "e2e-user@saa-mock.test";
const COOKIE_DOMAIN = "127.0.0.1";

type PlaywrightCookie = Parameters<BrowserContext["addCookies"]>[0][number];

function readSupabaseEnv() {
  const out = execFileSync("supabase", ["status", "-o", "env"], {
    cwd: process.cwd(),
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const env: Record<string, string> = {};
  for (const line of out.split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m) env[m[1]] = m[2];
  }
  const url = env.API_URL;
  const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY;
  const publishableKey = env.PUBLISHABLE_KEY || env.ANON_KEY;
  if (!url || !serviceKey || !publishableKey) {
    throw new Error("supabase status did not return API_URL / service key / publishable key");
  }
  return { url, serviceKey, publishableKey };
}

async function ensureUser(admin: SupabaseClient, email: string, password: string) {
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (!created.error) return;
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  const existing = data.users.find((u) => u.email === email);
  if (!existing) throw created.error;
  const updated = await admin.auth.admin.updateUserById(existing.id, { password, email_confirm: true });
  if (updated.error) throw updated.error;
}

/** Signs a test user in (a separate user per scenario that signs out, since sign-out revokes all of that user's sessions) with a fresh password and returns Playwright cookies for the session. */
export async function signInTestUser(email: string = DEFAULT_TEST_EMAIL): Promise<PlaywrightCookie[]> {
  const { url, serviceKey, publishableKey } = readSupabaseEnv();
  const password = randomBytes(24).toString("base64url") + "aA1!";

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  await ensureUser(admin, email, password);

  const jar = new Map<string, { value: string; options: Record<string, unknown> }>();
  const client = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => [...jar.entries()].map(([name, c]) => ({ name, value: c.value })),
      setAll: (cookies) => {
        for (const { name, value, options } of cookies) jar.set(name, { value, options: options ?? {} });
      },
    },
  });
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;

  const now = Math.floor(Date.now() / 1000);
  return [...jar.entries()]
    .filter(([, c]) => c.value !== "")
    .map(([name, c]) => {
      const maxAge = typeof c.options.maxAge === "number" ? c.options.maxAge : 400 * 24 * 3600;
      return {
        name,
        value: c.value,
        domain: COOKIE_DOMAIN,
        path: "/",
        expires: now + maxAge,
        httpOnly: Boolean(c.options.httpOnly),
        secure: false,
        sameSite: "Lax" as const,
      };
    });
}
