"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useDismissOnOutside } from "@/components/use-dismiss-on-outside";
import { kudoBoardFilterQuery, type KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoFilterOption } from "@/lib/kudos/kudo-board-types";

type KudoFilterDropdownProps = {
  kind: "hashtag" | "department";
  testId: string;
  label: string;
  options: KudoFilterOption[];
  selectedId: number | null;
  filters: KudoBoardFilters;
};

export function KudoFilterDropdown({ kind, testId, label, options, selectedId, filters }: KudoFilterDropdownProps) {
  const router = useRouter();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  useDismissOnOutside(open, containerRef, () => setOpen(false), triggerRef);

  const displayLabel = (option: KudoFilterOption) => (kind === "hashtag" ? `#${option.label}` : option.label);
  const selected = options.find((option) => option.id === selectedId) ?? null;

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    listRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function openList() {
    const selectedIndex = options.findIndex((option) => option.id === selectedId);
    setActiveIndex(selectedIndex === -1 ? 0 : selectedIndex);
    setOpen(true);
  }

  function select(option: KudoFilterOption) {
    const nextId = option.id === selectedId ? null : option.id;
    const next = kind === "hashtag" ? { ...filters, hashtagId: nextId } : { ...filters, departmentId: nextId };
    setOpen(false);
    triggerRef.current?.focus();
    router.push(`/sun-kudos${kudoBoardFilterQuery(next)}`, { scroll: false });
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) openList();
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const lastIndex = options.length - 1;
    if (event.key === "ArrowDown") setActiveIndex((current) => Math.min(lastIndex, current + 1));
    else if (event.key === "ArrowUp") setActiveIndex((current) => Math.max(0, current - 1));
    else if (event.key === "Home") setActiveIndex(0);
    else if (event.key === "End") setActiveIndex(lastIndex);
    else if (event.key === "Enter" || event.key === " ") {
      if (options[activeIndex]) select(options[activeIndex]);
    } else if (event.key === "Tab") setOpen(false);
    else return;
    event.preventDefault();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        data-testid={testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onTriggerKeyDown}
        className="flex h-14 items-center gap-2 rounded border border-[#998C5F] bg-[#FFEA9E1A] p-4 text-base leading-6 font-bold tracking-[0.15px] text-white transition-[background-color,transform] duration-200 ease-out hover:bg-[#FFEA9E33] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEA9E]"
      >
        <span className="max-w-40 truncate">{selected ? displayLabel(selected) : label}</span>
        <Image
          src="/sun-kudos/icon-chevron-down.svg"
          alt=""
          width={24}
          height={24}
          className={`transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open ? (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          tabIndex={-1}
          aria-activedescendant={`${listId}-${activeIndex}`}
          onKeyDown={onListKeyDown}
          className="absolute top-full right-0 z-30 mt-1 flex max-h-80 min-w-full max-w-[calc(100vw-2rem)] flex-col overflow-y-auto rounded-lg border border-[#998C5F] bg-[#00070C] p-1.5 outline-none"
        >
          {options.map((option, position) => {
            const isSelected = option.id === selectedId;
            return (
              <li
                key={option.id}
                id={`${listId}-${position}`}
                role="option"
                aria-selected={isSelected}
                data-active={position === activeIndex}
                onClick={() => select(option)}
                onMouseMove={() => setActiveIndex(position)}
                className={`cursor-pointer rounded p-4 text-base leading-6 font-bold tracking-[0.15px] whitespace-nowrap text-white transition-colors duration-200 motion-reduce:transition-none hover:bg-[#FFEA9E1A] ${
                  isSelected
                    ? "bg-[#FFEA9E33] [text-shadow:0_4px_4px_rgba(0,0,0,0.25),0_0_6px_#FAE287]"
                    : position === activeIndex
                      ? "bg-[#FFEA9E1A]"
                      : ""
                }`}
              >
                {displayLabel(option)}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
