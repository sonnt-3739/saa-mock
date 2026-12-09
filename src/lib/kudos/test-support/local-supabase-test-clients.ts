import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const NO_SESSION = { auth: { autoRefreshToken: false, persistSession: false } } as const;

function readLocalSupabaseEnv() {
  const out = execFileSync("supabase", ["status", "-o", "env"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const env: Record<string, string> = {};
  for (const line of out.split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m) env[m[1]] = m[2];
  }
  const url = env.API_URL;
  const serviceKey = env.SERVICE_ROLE_KEY || env.SECRET_KEY;
  const publishableKey = env.PUBLISHABLE_KEY || env.ANON_KEY;
  if (!url || !serviceKey || !publishableKey) throw new Error("local Supabase is not running");
  return { url, serviceKey, publishableKey };
}

const env = readLocalSupabaseEnv();

export const adminClient: SupabaseClient = createClient(env.url, env.serviceKey, NO_SESSION);

export function anonClient(): SupabaseClient {
  return createClient(env.url, env.publishableKey, NO_SESSION);
}

export async function signedInClient(email: string): Promise<{ client: SupabaseClient; profileId: string }> {
  const password = randomBytes(24).toString("base64url") + "aA1!";
  const created = await adminClient.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error) {
    const { data, error } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw error;
    const existing = data.users.find((u) => u.email === email);
    if (!existing) throw created.error;
    const updated = await adminClient.auth.admin.updateUserById(existing.id, { password });
    if (updated.error) throw updated.error;
  }
  const client = createClient(env.url, env.publishableKey, NO_SESSION);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const { data: profile, error: profileError } = await adminClient
    .from("profiles").select("id").eq("email", email).single();
  if (profileError) throw profileError;
  return { client, profileId: profile.id as string };
}
