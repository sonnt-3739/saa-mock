"use client";

import { useId } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { KUDO_TITLE_MAX } from "@/lib/kudos/validate-kudo-draft";
import { FieldLabel } from "./field-label";
import { FIELD_INPUT_CLASS, FIELD_ROW_CLASS } from "./write-kudo-styles";

type TitleFieldProps = { messages: WriteKudoMessages; value: string; invalid: boolean; onChange: (value: string) => void };

export function TitleField({ messages, value, invalid, onChange }: TitleFieldProps) {
  const inputId = useId();
  const hintId = useId();
  return (
    <div data-testid="field-title" data-invalid={invalid ? "true" : undefined} className={FIELD_ROW_CLASS}>
      <FieldLabel htmlFor={inputId} required className="md:w-[139px]">
        {messages.titleLabel}
      </FieldLabel>
      <div className="min-w-0 flex-1">
        <input
          id={inputId}
          type="text"
          value={value}
          maxLength={KUDO_TITLE_MAX}
          placeholder={messages.titlePlaceholder}
          aria-describedby={hintId}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
          className={FIELD_INPUT_CLASS}
        />
        <p id={hintId} className="mt-1.5 text-base leading-6 font-bold tracking-[0.15px] text-[#999999]">
          {messages.titleHintLine1}
          <br />
          {messages.titleHintLine2}
        </p>
      </div>
    </div>
  );
}
