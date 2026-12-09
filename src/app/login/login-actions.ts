"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AFTER_LOGIN_PATH, AUTH_CALLBACK_PATH, LOGIN_ERROR_PATH } from "@/lib/auth/auth-routes";
import { LOCALE_COOKIE, toLocale } from "@/lib/i18n/locale";
import { toSiteUrl } from "@/lib/site-url";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export async function signInWithGoogle(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const callbackUrl = toSiteUrl(AUTH_CALLBACK_PATH);
  callbackUrl.searchParams.set("next", AFTER_LOGIN_PATH);

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl.toString() },
  });

  if (error || !data.url) redirect(LOGIN_ERROR_PATH);
  redirect(data.url);
}

export async function setLocale(locale: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, toLocale(locale), {
    path: "/",
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: "lax",
  });
}
