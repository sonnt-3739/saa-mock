import Image from "next/image";
import Link from "next/link";
import type { AppShellMessages } from "@/lib/i18n/app-shell-messages";
import { PrimaryNav } from "./primary-nav";

export function AppFooter({ messages }: { messages: AppShellMessages }) {
  const navItems = [
    { href: "/", label: messages.navAbout },
    { href: "/awards-information", label: messages.navAwards },
    { href: "/sun-kudos", label: messages.navKudos },
    { href: "/standards", label: messages.navStandards },
  ];

  return (
    <footer className="flex flex-col items-center gap-6 border-t border-[#2E3940] px-4 pb-24 pt-10 text-center md:px-12 md:pb-10 xl:flex-row xl:justify-between xl:px-[90px] xl:text-left">
      <div className="flex flex-col items-center gap-6 xl:shrink-0 xl:flex-row xl:gap-20">
        <Link href="/" className="shrink-0">
          <Image src="/images/login/saa-logo.png" alt={messages.logoAlt} width={69} height={64} />
        </Link>
        <PrimaryNav label={messages.footerNavLabel} items={navItems} variant="footer" />
      </div>
      <p className="font-alt shrink-0 whitespace-nowrap text-base font-bold leading-6 text-white">{messages.copyright}</p>
    </footer>
  );
}
