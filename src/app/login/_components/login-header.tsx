import Image from "next/image";
import type { Locale } from "@/lib/i18n/locale";
import type { LoginMessages } from "@/lib/i18n/login-messages";
import { LanguageSwitcher } from "@/components/language-switcher";

type LoginHeaderProps = {
  locale: Locale;
  messages: LoginMessages;
};

export function LoginHeader({ locale, messages }: LoginHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between bg-[#0B0F12]/80 px-4 py-3 md:px-12 xl:px-36">
      <Image src="/images/login/saa-logo.png" alt="SAA 2025" width={52} height={48} priority />
      <LanguageSwitcher
        locale={locale}
        label={messages.languageLabel}
        menuLabel={messages.languageMenuLabel}
      />
    </header>
  );
}
