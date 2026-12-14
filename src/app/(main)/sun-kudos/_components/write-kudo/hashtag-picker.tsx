"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import type { KudoFilterOption } from "@/lib/kudos/kudo-board-types";
import { KUDO_MAX_HASHTAGS, normalizeHashtagLabel } from "@/lib/kudos/validate-kudo-draft";
import { FieldLabel } from "./field-label";
import { useOutsidePointerDown } from "./use-outside-pointer-down";
import { ADD_BUTTON_CLASS, DROPDOWN_OPTION_CLASS, DROPDOWN_PANEL_CLASS, FIELD_ROW_CLASS } from "./write-kudo-styles";

type HashtagPickerProps = {
  messages: WriteKudoMessages;
  options: KudoFilterOption[];
  selected: string[];
  invalid: boolean;
  onChange: (labels: string[]) => void;
};

const sameLabel = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function HashtagPicker({ messages, options, selected, invalid, onChange }: HashtagPickerProps) {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [alignRight, setAlignRight] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  useOutsidePointerDown(open, containerRef, () => setOpen(false));

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const needle = search.trim().replace(/^#+/, "").toLowerCase();
  const visible = options.filter((option) => option.label.toLowerCase().includes(needle));
  const full = selected.length >= KUDO_MAX_HASHTAGS;
  const isSelected = (label: string) => selected.some((item) => sameLabel(item, label));

  function toggle(label: string) {
    if (isSelected(label)) onChange(selected.filter((item) => !sameLabel(item, label)));
    else if (!full) onChange([...selected, label]);
  }

  function closePanel() {
    setOpen(false);
    setSearch("");
    triggerRef.current?.focus();
  }

  function openPanel() {
    const rect = triggerRef.current?.getBoundingClientRect();
    setAlignRight(rect ? rect.left + 318 > window.innerWidth - 32 : false);
    setActiveIndex(0);
    setOpen(true);
  }

  function onPanelKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    closePanel();
  }

  function onSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (visible.length === 0) return;
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (current + step + visible.length) % visible.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (needle === "") {
        if (visible[activeIndex]) toggle(visible[activeIndex].label);
        return;
      }
      const existing = options.find((option) => sameLabel(option.label, needle));
      const label = existing?.label ?? normalizeHashtagLabel(search);
      if (!label) return;
      if (existing && isSelected(label)) return;
      toggle(label);
      setSearch("");
    }
  }

  return (
    <div data-testid="field-hashtags" data-invalid={invalid ? "true" : undefined} className={FIELD_ROW_CLASS}>
      <FieldLabel required className="md:w-[108px]">
        {messages.hashtagLabel}
      </FieldLabel>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        {selected.map((label) => (
          <span
            key={label.toLowerCase()}
            data-testid="hashtag-chip"
            className="flex h-12 max-w-full items-center gap-2 rounded-lg border border-[#998C5F] bg-white py-2 pr-2 pl-4 text-base leading-6 font-bold tracking-[0.15px] text-[#00101A] group-data-[invalid=true]:border-[#CF1322]"
          >
            <span className="truncate">#{label}</span>
            <button
              type="button"
              aria-label={`${messages.removeHashtag} ${label}`}
              onClick={() => onChange(selected.filter((item) => !sameLabel(item, label)))}
              className="shrink-0 rounded transition-[opacity,transform] duration-200 hover:opacity-70 active:scale-90 focus-visible:outline-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none"
            >
              <Image src="/write-kudo/icon-close.svg" alt="" width={24} height={24} />
            </button>
          </span>
        ))}
        <div ref={containerRef} className="relative" onKeyDown={onPanelKeyDown}>
          <button
            ref={triggerRef}
            type="button"
            data-testid="hashtag-add"
            aria-label={messages.addHashtag}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            onClick={() => (open ? closePanel() : openPanel())}
            className={`${ADD_BUTTON_CLASS} group-data-[invalid=true]:border-[#CF1322]`}
          >
            <Image src="/write-kudo/icon-plus.svg" alt="" width={24} height={24} />
            <span className="flex flex-col">
              <span className="text-base leading-6 font-bold text-[#00101A]">{messages.hashtagButton}</span>
              <span className="text-[11px] leading-4 font-bold tracking-[0.5px] text-[#999999]">{messages.maxFive}</span>
            </span>
          </button>
          {open ? (
            <div className={`${DROPDOWN_PANEL_CLASS} ${alignRight ? "right-0" : "left-0"}`}>
              <input
                ref={searchRef}
                type="text"
                role="textbox"
                aria-label={messages.hashtagSearchLabel}
                aria-controls={listId}
                aria-activedescendant={visible[activeIndex] ? `${listId}-${activeIndex}` : undefined}
                autoComplete="off"
                value={search}
                maxLength={40}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={onSearchKeyDown}
                className="mb-1.5 h-10 w-full rounded border border-[#998C5F] bg-transparent px-3 text-base leading-6 font-bold text-white outline-none placeholder:text-[#999999] focus-visible:ring-1 focus-visible:ring-[#FFEA9E]"
              />
              <ul id={listId} role="listbox" aria-label={messages.hashtagListLabel} aria-multiselectable="true" className="max-h-64 overflow-y-auto">
                {visible.map((option, position) => {
                  const chosen = isSelected(option.label);
                  const disabled = !chosen && full;
                  return (
                    <li
                      key={option.id}
                      id={`${listId}-${position}`}
                      role="option"
                      aria-selected={chosen}
                      aria-disabled={disabled ? "true" : undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => setActiveIndex(position)}
                      onClick={() => !disabled && toggle(option.label)}
                      className={`${DROPDOWN_OPTION_CLASS} ${
                        chosen ? "bg-[#FFEA9E33]" : position === activeIndex ? "bg-[#FFEA9E1A]" : ""
                      } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                    >
                      <span className="min-w-0 truncate">#{option.label}</span>
                      {chosen ? <Image src="/write-kudo/icon-check-circle.svg" alt="" width={24} height={24} /> : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
