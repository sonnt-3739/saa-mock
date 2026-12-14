"use client";

import Image from "next/image";
import Link from "next/link";
import { useEditorState, type Editor } from "@tiptap/react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";

type ToolbarProps = { editor: Editor; messages: WriteKudoMessages; onInsertLink: () => void };

const CELL =
  "flex h-10 min-w-0 flex-1 items-center md:w-14 md:flex-none justify-center border-r border-b-0 border-[#998C5F] transition-colors duration-200 hover:bg-[#998C5F33] active:bg-[#998C5F66] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none";

export function EditorToolbar({ editor, messages, onInsertLink }: ToolbarProps) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      orderedList: current.isActive("orderedList"),
      link: current.isActive("link"),
      quote: current.isActive("blockquote"),
    }),
  });

  const buttons = [
    { key: "bold", label: messages.bold, icon: "icon-bold", on: active.bold, run: () => editor.chain().focus().toggleBold().run() },
    { key: "italic", label: messages.italic, icon: "icon-italic", on: active.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { key: "strike", label: messages.strike, icon: "icon-strikethrough", on: active.strike, run: () => editor.chain().focus().toggleStrike().run() },
    { key: "orderedList", label: messages.orderedList, icon: "icon-number-list", on: active.orderedList, run: () => editor.chain().focus().toggleOrderedList().run() },
    { key: "link", label: messages.insertLink, icon: "icon-link", on: active.link, run: onInsertLink },
    { key: "quote", label: messages.quote, icon: "icon-quote", on: active.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
  ];

  return (
    <div
      role="toolbar"
      aria-label={messages.toolbarLabel}
      className="flex min-h-10 flex-wrap overflow-hidden rounded-t-lg border border-b-0 border-[#998C5F] bg-[#FFF8E1]"
    >
      {buttons.map((button) => (
        <button
          key={button.key}
          type="button"
          aria-label={button.label}
          aria-pressed={button.on}
          onMouseDown={(event) => event.preventDefault()}
          onClick={button.run}
          className={`${CELL} ${button.on ? "bg-[#998C5F66]" : ""}`}
        >
          <Image src={`/write-kudo/${button.icon}.svg`} alt="" width={24} height={24} />
        </button>
      ))}
      <div className="flex min-w-0 basis-full items-center justify-center border-t border-[#998C5F] px-4 py-2 md:flex-1 md:basis-0 md:border-t-0 md:py-0">
        <Link
          href="/standards"
          target="_blank"
          className="truncate text-base leading-6 font-bold tracking-[0.15px] text-[#E46060] underline transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E46060] motion-reduce:transition-none"
        >
          {messages.communityStandards}
        </Link>
      </div>
    </div>
  );
}
