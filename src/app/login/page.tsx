import { cookies } from "next/headers";
import { LOCALE_COOKIE, toLocale } from "@/lib/i18n/locale";
import { getLoginMessages } from "@/lib/i18n/login-messages";
import { getSiteUrl } from "@/lib/site-url";
import { CanonicalHostRedirect } from "./_components/canonical-host-redirect";
import { LoginScreen } from "./_components/login-screen";

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

export const instant = false;

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [{ error }, cookieStore] = await Promise.all([searchParams, cookies()]);
  const locale = toLocale(cookieStore.get(LOCALE_COOKIE)?.value);

  return (
    <>
      <CanonicalHostRedirect siteUrl={getSiteUrl()} />
      <LoginScreen locale={locale} messages={getLoginMessages(locale)} showError={Boolean(error)} />
    </>
  );
}
