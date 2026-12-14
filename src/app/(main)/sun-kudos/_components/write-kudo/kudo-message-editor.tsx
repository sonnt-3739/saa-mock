"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { kudoContentPlainText, sanitizeKudoContent } from "@/lib/kudos/kudo-rich-content";
import { KUDO_MESSAGE_MAX } from "@/lib/kudos/validate-kudo-draft";
import { AddLinkDialog } from "./add-link-dialog";
import { EditorToolbar } from "./editor-toolbar";
import { MentionSuggestionList } from "./mention-suggestion-list";
import { useMentionSuggestion } from "./use-mention-suggestion";

const EDITOR_BODY_CLASS = [
  "h-[200px] overflow-y-auto rounded-b-lg border border-[#998C5F] bg-white group-data-[invalid=true]:border-[#CF1322]",
  "[&_.ProseMirror]:min-h-full [&_.ProseMirror]:px-4 [&_.ProseMirror]:py-3 [&_.ProseMirror]:text-base [&_.ProseMirror]:leading-6 [&_.ProseMirror]:font-medium [&_.ProseMirror]:tracking-[0.15px] [&_.ProseMirror]:text-[#00101A] [&_.ProseMirror]:outline-none md:[&_.ProseMirror]:px-6",
  "[&_.ProseMirror_p.is-editor-empty:first-child]:before:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:float-left [&_.ProseMirror_p.is-editor-empty:first-child]:before:h-0 [&_.ProseMirror_p.is-editor-empty:first-child]:before:font-bold [&_.ProseMirror_p.is-editor-empty:first-child]:before:whitespace-pre-line [&_.ProseMirror_p.is-editor-empty:first-child]:before:text-[#999999] [&_.ProseMirror_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
  "[&_.ProseMirror_strong]:font-extrabold [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-[#998C5F] [&_.ProseMirror_blockquote]:pl-3 [&_.ProseMirror_a]:text-[#E46060] [&_.ProseMirror_a]:underline",
].join(" ");

type KudoMessageEditorProps = {
  messages: WriteKudoMessages;
  invalid: boolean;
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
  onDocChange: (doc: unknown) => void;
};

function messageLength(doc: unknown): number {
  const content = sanitizeKudoContent(doc);
  return content ? kudoContentPlainText(content).length : 0;
}

export function KudoMessageEditor({ messages, invalid, linkOpen, onLinkOpenChange, onDocChange }: KudoMessageEditorProps) {
  const mention = useMentionSuggestion();
  const [count, setCount] = useState(0);
  const onDocChangeRef = useRef(onDocChange);
  useEffect(() => {
    onDocChangeRef.current = onDocChange;
  });

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: false,
          linkOnPaste: false,
          protocols: ["http", "https"],
          defaultProtocol: "https",
        },
      }),
      Placeholder.configure({ placeholder: `${messages.messagePlaceholder}\n${messages.messagePlaceholderExample}` }),
      mention.extension,
    ],
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": messages.messageLabel,
        "data-testid": "kudo-message-editor",
      },
    },
    onUpdate: ({ editor: current }) => {
      const doc = current.getJSON();
      setCount(messageLength(doc));
      onDocChangeRef.current(doc);
    },
  });

  const selectedText = editor ? editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to, " ") : "";

  return (
    <div data-testid="field-message" data-invalid={invalid ? "true" : undefined} className="group">
      {editor ? <EditorToolbar editor={editor} messages={messages} onInsertLink={() => onLinkOpenChange(true)} /> : null}
      <div className={EDITOR_BODY_CLASS}>
        <EditorContent editor={editor} className="h-full" />
      </div>
      <div className="mt-1 flex items-start justify-between gap-4 text-base leading-6 font-bold tracking-[0.5px]">
        <p className="text-[#00101A]">{messages.mentionHint}</p>
        <p
          data-testid="kudo-message-counter"
          data-over-limit={count > KUDO_MESSAGE_MAX ? "true" : undefined}
          className="shrink-0 text-[#999999] data-[over-limit=true]:text-[#CF1322]"
        >
          {count.toLocaleString("vi-VN")}/{KUDO_MESSAGE_MAX.toLocaleString("vi-VN")}
        </p>
      </div>
      {mention.state ? (
        <MentionSuggestionList state={mention.state} messages={messages} onHover={mention.setActiveIndex} />
      ) : null}
      {linkOpen && editor ? (
        <AddLinkDialog
          messages={messages}
          initialText={selectedText}
          onClose={() => {
            onLinkOpenChange(false);
            editor.commands.focus();
          }}
          onSave={({ text, url }) => {
            onLinkOpenChange(false);
            editor
              .chain()
              .focus()
              .insertContent({ type: "text", text, marks: [{ type: "link", attrs: { href: url } }] })
              .run();
          }}
        />
      ) : null}
    </div>
  );
}
