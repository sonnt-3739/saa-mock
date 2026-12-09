"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { useDismissOnOutside, handleMenuKeyDown } from "@/components/use-dismiss-on-outside";
import { signOut } from "@/lib/auth/sign-out-action";

type ProfileMenuProps = {
  triggerLabel: string;
  profileLabel: string;
  logoutLabel: string;
};

const ITEM_CLASS =
  "flex w-full items-center gap-1 rounded p-4 text-left text-base font-bold leading-6 tracking-[0.15px] text-white transition-colors duration-200 hover:bg-[#FFEA9E1A] focus-visible:bg-[#FFEA9E1A] focus-visible:outline-none";

export function ProfileMenu({ triggerLabel, profileLabel, logoutLabel }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useDismissOnOutside(open, containerRef, () => setOpen(false), triggerRef);

  return (
    <div ref={containerRef} onKeyDown={handleMenuKeyDown} className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-testid="profile-menu-trigger"
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-10 items-center justify-center rounded border border-[#998C5F] transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
      >
        <Image src="/icons/user.svg" alt="" width={24} height={24} />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={triggerLabel}
          className="absolute right-0 top-full mt-2 flex min-w-[133px] flex-col rounded-lg border border-[#998C5F] bg-[#00070C] p-1.5"
        >
          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`${ITEM_CLASS} bg-[#FFEA9E1A] [text-shadow:0_0_6px_#FAE287]`}
          >
            {profileLabel}
            <Image src="/icons/user.svg" alt="" width={24} height={24} />
          </Link>
          <form action={signOut} role="none">
            <button type="submit" role="menuitem" className={ITEM_CLASS}>
              {logoutLabel}
              <Image src="/icons/chevron-right.svg" alt="" width={24} height={24} />
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
