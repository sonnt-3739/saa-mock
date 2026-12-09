import { AppFooter } from "@/components/app-shell/app-footer";
import { AppHeader } from "@/components/app-shell/app-header";
import { FloatingWidget } from "@/components/app-shell/floating-widget";
import { getAppShellMessages } from "@/lib/i18n/app-shell-messages";
import { getRequestLocale } from "@/lib/i18n/get-request-locale";

export const instant = false;

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  const messages = getAppShellMessages(locale);

  return (
    <div className="flex min-h-screen flex-col bg-[#00101A] text-white">
      <AppHeader locale={locale} messages={messages} />
      <main className="flex-1">{children}</main>
      <AppFooter messages={messages} />
      <FloatingWidget messages={messages} />
    </div>
  );
}
