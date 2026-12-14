"use client";

import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import type { SunnerOption } from "@/lib/kudos/write-kudo-types";
import { FieldLabel } from "./field-label";
import { SunnerAvatar } from "./sunner-avatar";
import { useOutsidePointerDown } from "./use-outside-pointer-down";
import { useSunnerSearch } from "./use-sunner-search";
import { DROPDOWN_OPTION_CLASS, FIELD_INPUT_CLASS, FIELD_ROW_CLASS } from "./write-kudo-styles";

type RecipientComboboxProps = {
  messages: WriteKudoMessages;
  value: SunnerOption | null;
  invalid: boolean;
  onChange: (value: SunnerOption | null) => void;
};

export function RecipientCombobox({ messages, value, invalid, onChange }: RecipientComboboxProps) {
  const labelId = useId();
  const inputId = useId();
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [text, setText] = useState(value?.name ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const { items, settled } = useSunnerSearch(text, open);
  useOutsidePointerDown(open, containerRef, () => setOpen(false));

  const showList = open && settled;
  const activeId = showList && items[activeIndex] ? `${listId}-${activeIndex}` : undefined;

  function choose(option: SunnerOption) {
    onChange(option);
    setText(option.name);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      if (!showList) return;
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (items.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (current + step + items.length) % items.length);
    } else if (event.key === "Enter" && showList && items[activeIndex]) {
      event.preventDefault();
      choose(items[activeIndex]);
    }
  }

  return (
    <div data-testid="field-recipient" data-invalid={invalid ? "true" : undefined} className={FIELD_ROW_CLASS}>
      <FieldLabel id={labelId} htmlFor={inputId} required className="md:w-[146px]">
        {messages.recipientLabel}
      </FieldLabel>
      <div ref={containerRef} className="relative min-w-0 flex-1">
        <input
          id={inputId}
          role="combobox"
          aria-labelledby={labelId}
          aria-expanded={showList}
          aria-controls={showList ? listId : undefined}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          autoComplete="off"
          value={text}
          placeholder={messages.recipientPlaceholder}
          onChange={(event) => {
            setText(event.target.value);
            setActiveIndex(0);
            setOpen(event.target.value.trim() !== "");
            if (value) onChange(null);
          }}
          onKeyDown={onKeyDown}
          className={`${FIELD_INPUT_CLASS} pr-12`}
        />
        <Image
          src="/write-kudo/icon-caret-down.svg"
          alt=""
          width={24}
          height={24}
          className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
        />
        {showList ? (
          <ul
            id={listId}
            role="listbox"
            aria-label={messages.recipientListLabel}
            className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-[#998C5F] bg-[#00070C] p-1.5"
          >
            {items.length === 0 ? (
              <li role="presentation" className="p-3 text-base leading-6 font-bold text-[#999999]">
                {messages.noResults}
              </li>
            ) : (
              items.map((option, position) => (
                <li
                  key={option.id}
                  id={`${listId}-${position}`}
                  role="option"
                  aria-selected={value?.id === option.id}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActiveIndex(position)}
                  onClick={() => choose(option)}
                  className={`${DROPDOWN_OPTION_CLASS} justify-start ${position === activeIndex ? "bg-[#FFEA9E1A]" : ""}`}
                >
                  <SunnerAvatar url={option.avatarUrl} />
                  <span className="min-w-0 flex-1 truncate">{option.name}</span>
                  {option.department ? (
                    <span className="shrink-0 text-sm leading-5 text-[#999999]">{option.department}</span>
                  ) : null}
                </li>
              ))
            )}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
