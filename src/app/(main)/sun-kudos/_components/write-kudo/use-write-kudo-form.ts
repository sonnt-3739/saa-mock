import { useState } from "react";
import { createKudo } from "@/app/(main)/sun-kudos/write-kudo-actions";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { validateKudoDraft, type KudoDraft, type KudoDraftField } from "@/lib/kudos/validate-kudo-draft";
import type { SunnerOption } from "@/lib/kudos/write-kudo-types";
import { useKudoImages } from "./use-kudo-images";

const FIELD_FIELDS: KudoDraftField[] = ["recipient", "title", "message", "hashtags", "nickname"];

export function useWriteKudoForm(messages: WriteKudoMessages, onSent: () => void) {
  const [recipient, setRecipient] = useState<SunnerOption | null>(null);
  const [title, setTitle] = useState("");
  const [doc, setDoc] = useState<unknown>(null);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [anonymous, setAnonymous] = useState(false);
  const [nickname, setNickname] = useState("");
  const [invalid, setInvalid] = useState<KudoDraftField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const images = useKudoImages(messages);

  function clearInvalid(field: KudoDraftField) {
    if (!invalid.includes(field)) return;
    const next = invalid.filter((item) => item !== field);
    setInvalid(next);
    if (next.every((item) => !FIELD_FIELDS.includes(item))) setError(null);
  }

  function reportInvalid(fields: KudoDraftField[]) {
    setInvalid(fields);
    setError(fields.some((field) => FIELD_FIELDS.includes(field)) ? messages.requiredError : messages.sendFailed);
  }

  async function submit() {
    if (sending || images.images.some((image) => image.uploading)) return;
    const draft: KudoDraft = {
      receiverId: recipient?.id ?? null,
      title,
      content: doc,
      hashtagLabels: hashtags,
      imagePaths: images.images.flatMap((image) => (image.path ? [image.path] : [])),
      isAnonymous: anonymous,
      anonymousName: nickname,
    };
    const check = validateKudoDraft(draft);
    if (!check.ok) return reportInvalid(check.invalid);

    setSending(true);
    setError(null);
    setInvalid([]);
    let result: Awaited<ReturnType<typeof createKudo>> | null = null;
    try {
      result = await createKudo(draft);
    } catch {
      result = null;
    }
    if (result?.ok) return onSent();
    setSending(false);
    if (result && result.reason === "invalid") reportInvalid(result.invalid);
    else setError(messages.sendFailed);
  }

  return {
    recipient,
    title,
    hashtags,
    anonymous,
    nickname,
    invalid,
    error,
    sending,
    images,
    setRecipient: (value: SunnerOption | null) => {
      setRecipient(value);
      if (value) clearInvalid("recipient");
    },
    setTitle: (value: string) => {
      setTitle(value);
      if (value.trim()) clearInvalid("title");
    },
    setDoc: (value: unknown) => {
      setDoc(value);
      clearInvalid("message");
    },
    setHashtags: (value: string[]) => {
      setHashtags(value);
      if (value.length > 0) clearInvalid("hashtags");
    },
    setAnonymous: (value: boolean) => {
      setAnonymous(value);
      if (!value) {
        setNickname("");
        clearInvalid("nickname");
      }
    },
    setNickname: (value: string) => {
      setNickname(value);
      if (value.trim()) clearInvalid("nickname");
    },
    submit,
  };
}
