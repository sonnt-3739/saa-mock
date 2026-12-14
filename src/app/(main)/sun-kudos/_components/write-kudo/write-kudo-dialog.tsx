"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { kudoBoardHrefWithoutCompose } from "@/lib/kudos/kudo-board-filters";
import type { KudoFilterOption } from "@/lib/kudos/kudo-board-types";
import { AnonymousField } from "./anonymous-field";
import { HashtagPicker } from "./hashtag-picker";
import { ImagePicker } from "./image-picker";
import { KudoMessageEditor } from "./kudo-message-editor";
import { RecipientCombobox } from "./recipient-combobox";
import { TitleField } from "./title-field";
import { useFocusTrap, useRestoreFocusOnUnmount } from "./use-focus-trap";
import { useWriteKudoForm } from "./use-write-kudo-form";
import { WriteKudoFooter } from "./write-kudo-footer";

type WriteKudoDialogProps = { messages: WriteKudoMessages; hashtagOptions: KudoFilterOption[] };

export function WriteKudoDialog({ messages, hashtagOptions }: WriteKudoDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);

  const close = () => router.replace(kudoBoardHrefWithoutCompose(window.location.search), { scroll: false });
  const form = useWriteKudoForm(messages, () => {
    close();
    router.refresh();
  });

  const cancel = () => {
    form.images.discardUploaded();
    close();
  };

  const closeRef = useRef(cancel);
  useEffect(() => {
    closeRef.current = cancel;
  });

  useFocusTrap(panelRef, !linkOpen);
  useRestoreFocusOnUnmount();

  useEffect(() => {
    panelRef.current?.querySelector<HTMLElement>("input")?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (linkOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) closeRef.current();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [linkOpen]);

  const invalid = (field: (typeof form.invalid)[number]) => form.invalid.includes(field);

  return (
    <div
      data-testid="write-kudo-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && cancel()}
      className="fixed inset-0 z-[100] flex overflow-y-auto overscroll-contain bg-[rgba(0,16,26,0.8)] p-4 transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none md:p-6"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="m-auto w-full max-w-[752px] rounded-3xl bg-[#FFF8E1] p-6 transition-[opacity,transform] duration-200 starting:scale-95 starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:scale-100 md:p-10"
      >
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
          }}
          className="flex flex-col gap-8"
        >
          <h2 id={titleId} className="text-center text-2xl leading-8 font-bold text-[#00101A] md:text-[32px] md:leading-10">
            {messages.dialogTitle}
          </h2>
          <RecipientCombobox
            messages={messages}
            value={form.recipient}
            invalid={invalid("recipient")}
            onChange={form.setRecipient}
          />
          <TitleField messages={messages} value={form.title} invalid={invalid("title")} onChange={form.setTitle} />
          <KudoMessageEditor
            messages={messages}
            invalid={invalid("message")}
            linkOpen={linkOpen}
            onLinkOpenChange={setLinkOpen}
            onDocChange={form.setDoc}
          />
          <HashtagPicker
            messages={messages}
            options={hashtagOptions}
            selected={form.hashtags}
            invalid={invalid("hashtags")}
            onChange={form.setHashtags}
          />
          <ImagePicker
            messages={messages}
            images={form.images.images}
            error={form.images.error}
            onAdd={form.images.addFiles}
            onRemove={form.images.remove}
          />
          <AnonymousField
            messages={messages}
            checked={form.anonymous}
            nickname={form.nickname}
            nicknameInvalid={invalid("nickname")}
            onCheckedChange={form.setAnonymous}
            onNicknameChange={form.setNickname}
          />
          <WriteKudoFooter messages={messages} sending={form.sending} error={form.error} onCancel={cancel} />
        </form>
      </div>
    </div>
  );
}
