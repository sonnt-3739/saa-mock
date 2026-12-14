"use client";

import { useId } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { KUDO_NICKNAME_MAX } from "@/lib/kudos/validate-kudo-draft";
import { FieldLabel } from "./field-label";
import { FIELD_INPUT_CLASS, FIELD_ROW_CLASS } from "./write-kudo-styles";

type AnonymousFieldProps = {
  messages: WriteKudoMessages;
  checked: boolean;
  nickname: string;
  nicknameInvalid: boolean;
  onCheckedChange: (checked: boolean) => void;
  onNicknameChange: (nickname: string) => void;
};

export function AnonymousField({
  messages,
  checked,
  nickname,
  nicknameInvalid,
  onCheckedChange,
  onNicknameChange,
}: AnonymousFieldProps) {
  const labelId = useId();
  const nicknameId = useId();
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-labelledby={labelId}
          onClick={() => onCheckedChange(!checked)}
          className="flex size-6 shrink-0 items-center justify-center rounded border border-[#998C5F] bg-white transition-colors duration-200 hover:bg-[#FFEA9E66] active:bg-[#FFEA9E99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none"
        >
          {checked ? <span aria-hidden="true" className="size-4 rounded-sm bg-[#998C5F]" /> : null}
        </button>
        <span
          id={labelId}
          onClick={() => onCheckedChange(!checked)}
          className={`cursor-pointer text-[22px] transition-colors duration-200 motion-reduce:transition-none leading-7 font-bold ${checked ? "text-[#00101A]" : "text-[#999999]"}`}
        >
          {messages.anonymousLabel}
        </span>
      </div>
      {checked ? (
        <div data-testid="field-nickname" data-invalid={nicknameInvalid ? "true" : undefined} className={FIELD_ROW_CLASS}>
          <FieldLabel htmlFor={nicknameId} required>
            {messages.nicknameLabel}
          </FieldLabel>
          <input
            id={nicknameId}
            type="text"
            value={nickname}
            maxLength={KUDO_NICKNAME_MAX}
            placeholder={messages.nicknamePlaceholder}
            autoComplete="off"
            onChange={(event) => onNicknameChange(event.target.value)}
            className={FIELD_INPUT_CLASS}
          />
        </div>
      ) : null}
    </div>
  );
}
