import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AFTER_LOGIN_PATH } from "@/lib/auth/auth-routes";
import { LOCALE_COOKIE, toLocale } from "@/lib/i18n/locale";
import { getLoginMessages } from "@/lib/i18n/login-messages";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";
import { LoginScreen } from "./_components/login-screen";

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

export const instant = false;

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect(AFTER_LOGIN_PATH);

  const [{ error }, cookieStore] = await Promise.all([searchParams, cookies()]);
  const locale = toLocale(cookieStore.get(LOCALE_COOKIE)?.value);

  return <LoginScreen locale={locale} messages={getLoginMessages(locale)} showError={Boolean(error)} />;
}
