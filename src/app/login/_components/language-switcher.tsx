"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { setLocale } from "@/app/login/login-actions";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { getLoginMessages } from "@/lib/i18n/login-messages";

type LanguageSwitcherProps = {
  locale: Locale;
  label: string;
  menuLabel: string;
};

export function LanguageSwitcher({ locale, label, menuLabel }: LanguageSwitcherProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function select(next: Locale) {
    setOpen(false);
    await setLocale(next);
    router.refresh();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid="language-switcher"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-1 rounded p-4 transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
      >
        {locale === "vi" ? <Image src="/icons/flag-vn.svg" alt="" width={24} height={24} /> : null}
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
          className="absolute right-0 top-full mt-1 flex min-w-[120px] flex-col rounded border border-[#2E3940] bg-[#0B0F12] p-1"
        >
          {LOCALES.map((code) => (
            <button
              key={code}
              type="button"
              role="menuitem"
              onClick={() => select(code)}
              className="rounded px-4 py-3 text-left text-base font-bold leading-6 text-white transition-colors duration-200 hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
            >
              {getLoginMessages(code).languageLabel}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
