import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import type { AppShellMessages } from "@/lib/i18n/app-shell-messages";
import type { Locale } from "@/lib/i18n/locale";
import { NotificationMenu } from "./notification-menu";
import { PrimaryNav } from "./primary-nav";
import { ProfileMenu } from "./profile-menu";

type AppHeaderProps = {
  locale: Locale;
  messages: AppShellMessages;
};

export function AppHeader({ locale, messages }: AppHeaderProps) {
  const navItems = [
    { href: "/", label: messages.navAbout },
    { href: "/awards-information", label: messages.navAwards },
    { href: "/sun-kudos", label: messages.navKudos },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between bg-[#101417]/80 px-4 py-3 md:px-12 xl:px-36">
      <div className="flex items-center gap-4 xl:gap-16">
        <Link href="/" className="shrink-0">
          <Image src="/images/login/saa-logo.png" alt={messages.logoAlt} width={52} height={48} priority />
        </Link>
        <div className="hidden md:block">
          <PrimaryNav label={messages.primaryNavLabel} items={navItems} variant="header" />
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        <NotificationMenu
          triggerLabel={messages.notificationsLabel}
          title={messages.notificationsTitle}
          emptyText={messages.notificationsEmpty}
        />
        <LanguageSwitcher locale={locale} label={messages.languageLabel} menuLabel={messages.languageMenuLabel} />
        <ProfileMenu
          triggerLabel={messages.profileMenuLabel}
          profileLabel={messages.profile}
          logoutLabel={messages.logout}
        />
      </div>
    </header>
  );
}
