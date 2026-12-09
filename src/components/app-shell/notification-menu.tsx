"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useDismissOnOutside } from "@/components/use-dismiss-on-outside";

type NotificationMenuProps = {
  triggerLabel: string;
  title: string;
  emptyText: string;
};

export function NotificationMenu({ triggerLabel, title, emptyText }: NotificationMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useDismissOnOutside(open, containerRef, () => setOpen(false), triggerRef);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-testid="notification-trigger"
        aria-label={triggerLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-10 items-center justify-center rounded transition-colors duration-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
      >
        <Image src="/icons/bell.svg" alt="" width={24} height={24} />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={title}
          className="absolute right-0 top-full mt-2 w-[528px] max-w-[calc(100vw-32px)] rounded-2xl bg-[#00070C] px-4 py-2"
        >
          <h2 className="py-3 text-2xl font-bold leading-8 text-white">{title}</h2>
          <p className="px-0 pb-6 pt-2 text-base font-bold leading-6 tracking-[0.5px] text-[#999999]">
            {emptyText}
          </p>
        </div>
      ) : null}
    </div>
  );
}
