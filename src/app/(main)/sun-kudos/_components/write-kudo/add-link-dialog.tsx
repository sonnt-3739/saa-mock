"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { isSafeLinkHref } from "@/lib/kudos/kudo-rich-content";
import { FieldLabel } from "./field-label";
import { useFocusTrap } from "./use-focus-trap";
import { FIELD_INPUT_CLASS } from "./write-kudo-styles";

const LINK_TEXT_MAX = 100;

type AddLinkDialogProps = {
  messages: WriteKudoMessages;
  initialText: string;
  onSave: (link: { text: string; url: string }) => void;
  onClose: () => void;
};

export function AddLinkDialog({ messages, initialText, onSave, onClose }: AddLinkDialogProps) {
  const titleId = useId();
  const textId = useId();
  const urlId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(initialText.slice(0, LINK_TEXT_MAX));
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  useFocusTrap(panelRef, true);

  useEffect(() => {
    textRef.current?.focus();
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    const cleanText = text.trim();
    const cleanUrl = url.trim();
    if (cleanText.length < 1 || cleanText.length > LINK_TEXT_MAX) return setError(messages.linkTextError);
    if (!isSafeLinkHref(cleanUrl)) return setError(messages.linkUrlError);
    onSave({ text: cleanText, url: cleanUrl });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  }

  return createPortal(
    <div
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className="fixed inset-0 z-[110] flex overflow-y-auto overscroll-contain bg-[#00101A66] p-4 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className="m-auto w-full max-w-[752px] rounded-3xl bg-[#FFF8E1] p-6 transition-[opacity,transform] duration-200 starting:scale-95 starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:scale-100 md:p-10"
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-8">
          <h2 id={titleId} className="text-2xl leading-8 font-bold text-[#00101A] md:text-[32px] md:leading-10">
            {messages.addLinkTitle}
          </h2>
          <div className="group flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <FieldLabel htmlFor={textId} className="md:pt-0">
              {messages.linkTextLabel}
            </FieldLabel>
            <input
              ref={textRef}
              id={textId}
              type="text"
              value={text}
              maxLength={LINK_TEXT_MAX}
              autoComplete="off"
              onChange={(event) => setText(event.target.value)}
              className={FIELD_INPUT_CLASS}
            />
          </div>
          <div className="group flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <FieldLabel htmlFor={urlId} className="md:pt-0">
              {messages.linkUrlLabel}
            </FieldLabel>
            <input
              id={urlId}
              type="text"
              inputMode="url"
              value={url}
              maxLength={2048}
              autoComplete="off"
              onChange={(event) => setUrl(event.target.value)}
              className={FIELD_INPUT_CLASS}
            />
          </div>
          {error ? (
            <p data-testid="add-link-error" role="status" className="text-base leading-6 font-bold text-[#CF1322]">
              {error}
            </p>
          ) : null}
          <div className="flex gap-4 md:gap-6">
            <button
              type="button"
              onClick={onClose}
              className="flex h-[60px] w-[110px] shrink-0 md:w-[146px] items-center justify-center gap-2 rounded border border-[#998C5F] bg-[#FFEA9E1A] px-4 text-base leading-6 font-bold text-[#00101A] transition-colors duration-200 hover:bg-[#FFEA9E66] active:bg-[#FFEA9E99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none"
            >
              {messages.cancel}
              <Image src="/write-kudo/icon-close.svg" alt="" width={24} height={24} />
            </button>
            <button
              type="submit"
              className="flex h-[60px] min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FFEA9E] text-[22px] leading-7 font-bold text-[#00101A] transition-[background-color,transform] duration-200 hover:bg-[#FFE27A] active:scale-[0.99] active:bg-[#FFD966] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {messages.save}
              <Image src="/write-kudo/icon-link.svg" alt="" width={24} height={24} />
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
