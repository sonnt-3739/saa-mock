"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { setLocale } from "@/app/login/login-actions";
import { useDismissOnOutside, handleMenuKeyDown } from "@/components/use-dismiss-on-outside";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { getLoginMessages } from "@/lib/i18n/login-messages";

const FLAG_SRC: Record<Locale, string> = { vi: "/icons/flag-vn.svg", en: "/icons/flag-en.svg" };

type LanguageSwitcherProps = {
  locale: Locale;
  label: string;
  menuLabel: string;
};

export function LanguageSwitcher({ locale, label, menuLabel }: LanguageSwitcherProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useDismissOnOutside(open, containerRef, () => setOpen(false), triggerRef);

  async function select(next: Locale) {
    setOpen(false);
    await setLocale(next);
    router.refresh();
  }

  return (
    <div ref={containerRef} onKeyDown={handleMenuKeyDown} className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-testid="language-switcher"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded p-4 transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
      >
        <Image src={FLAG_SRC[locale]} alt="" width={24} height={24} />
        <span className="text-base font-bold leading-6 tracking-[0.15px] text-white">{label}</span>
        <Image
          src="/icons/chevron-down.svg"
          alt=""
          width={24}
          height={24}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={menuLabel}
          className="absolute right-0 top-full mt-1 flex min-w-[122px] flex-col rounded-lg border border-[#998C5F] bg-[#00070C] p-1.5"
        >
          {LOCALES.map((code) => (
            <button
              key={code}
              type="button"
              role="menuitem"
              onClick={() => select(code)}
              className={`flex items-center justify-center gap-1 p-4 text-base font-bold leading-6 tracking-[0.15px] text-white transition-colors duration-200 hover:bg-[#FFEA9E1A] focus-visible:bg-[#FFEA9E1A] focus-visible:outline-none ${
                code === locale ? "rounded-sm bg-[#FFEA9E33]" : "rounded"
              }`}
            >
              <Image src={FLAG_SRC[code]} alt="" width={24} height={24} />
              {getLoginMessages(code).languageLabel}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
