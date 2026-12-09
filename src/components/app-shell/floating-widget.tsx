"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDismissOnOutside } from "@/components/use-dismiss-on-outside";
import type { AppShellMessages } from "@/lib/i18n/app-shell-messages";

const ITEM_CLASS =
  "flex items-center gap-2 rounded bg-[#FFEA9E] p-4 text-2xl font-bold leading-8 text-[#00101A] [box-shadow:0_0_6px_#FAE287,0_4px_4px_#00000040] transition-[filter] duration-200 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none";

export function FloatingWidget({ messages }: { messages: AppShellMessages }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useDismissOnOutside(open, containerRef, () => setOpen(false));

  useEffect(() => {
    if (open) containerRef.current?.querySelector<HTMLElement>("a")?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <div ref={containerRef} className="fixed bottom-6 right-[19px] z-40">
      {open ? (
        <div className="flex flex-col items-end gap-5">
          <Link href="/rules" className={ITEM_CLASS}>
            <Image src="/icons/saa-mark.svg" alt="" width={24} height={24} />
            {messages.widgetRules}
          </Link>
          <Link href="/kudos/new" className={ITEM_CLASS}>
            <Image src="/icons/pencil.svg" alt="" width={24} height={24} />
            {messages.widgetWriteKudos}
          </Link>
          <button
            type="button"
            aria-label={messages.widgetClose}
            onClick={() => setOpen(false)}
            className="flex size-14 items-center justify-center rounded-full bg-[#D4271D] transition-[filter] duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none"
          >
            <Image src="/icons/close.svg" alt="" width={24} height={24} />
          </button>
        </div>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        data-testid="widget-trigger"
        aria-label={messages.widgetLabel}
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`${open ? "hidden" : "flex"} items-center gap-2 rounded-full bg-[#FFEA9E] p-4 text-2xl font-bold leading-8 text-[#00101A] [box-shadow:0_0_6px_#FAE287,0_4px_4px_#00000040] transition-[filter] duration-200 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none`}
      >
        <Image src="/icons/pencil.svg" alt="" width={24} height={24} />
        <span aria-hidden="true">/</span>
        <Image src="/icons/saa-mark.svg" alt="" width={24} height={24} />
      </button>
    </div>
  );
}
