"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type PrimaryNavItem = { href: string; label: string };

type PrimaryNavProps = {
  label: string;
  items: PrimaryNavItem[];
  variant: "header" | "footer";
};

const VARIANT_CLASS = {
  header: "gap-6 text-sm leading-5 tracking-[0.1px]",
  footer: "gap-x-6 gap-y-2 text-base leading-6 tracking-[0.15px] md:gap-x-12",
} as const;

export function PrimaryNav({ label, items, variant }: PrimaryNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label}>
      <ul className={`flex flex-wrap items-center ${VARIANT_CLASS[variant]}`}>
        {items.map(({ href, label: text }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={active ? () => window.scrollTo({ top: 0, behavior: "smooth" }) : undefined}
                className={`block rounded p-4 font-bold transition-colors duration-200 hover:bg-[#FFEA9E1A] hover:[text-shadow:0_0_6px_#FAE287] focus-visible:bg-[#FFEA9E1A] focus-visible:outline-none ${
                  active
                    ? "border-b border-[#FFEA9E] text-[#FFEA9E] [text-shadow:0_0_6px_#FAE287]"
                    : "text-white"
                }`}
              >
                {text}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
