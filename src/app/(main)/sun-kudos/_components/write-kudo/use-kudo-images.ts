import { useEffect, useRef, useState } from "react";
import { discardKudoImages, uploadKudoImage } from "@/app/(main)/sun-kudos/write-kudo-actions";
import { KUDO_IMAGE_MAX_BYTES } from "@/lib/kudos/detect-kudo-image-type";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { KUDO_MAX_IMAGES } from "@/lib/kudos/validate-kudo-draft";

export const KUDO_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";
const ACCEPTED_TYPES = KUDO_IMAGE_ACCEPT.split(",");

export type KudoImage = { key: number; localUrl: string; path: string | null; uploading: boolean };

export function useKudoImages(messages: WriteKudoMessages) {
  const [images, setImages] = useState<KudoImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const current = useRef<KudoImage[]>([]);
  const nextKey = useRef(0);
  const disposed = useRef(false);

  const discard = (paths: string[]) => {
    if (paths.length > 0) discardKudoImages(paths).catch(() => undefined);
  };

  const commit = (next: KudoImage[]) => {
    current.current = next;
    setImages(next);
  };

  useEffect(() => {
    disposed.current = false;
    return () => {
      disposed.current = true;
      current.current.forEach((image) => URL.revokeObjectURL(image.localUrl));
    };
  }, []);

  async function addFiles(files: File[]) {
    setError(null);
    const room = KUDO_MAX_IMAGES - current.current.length;
    const accepted = files.filter((file) => ACCEPTED_TYPES.includes(file.type) && file.size <= KUDO_IMAGE_MAX_BYTES);
    if (accepted.length < files.length) setError(messages.imageError);

    const queued = accepted.slice(0, Math.max(0, room)).map((file) => ({
      file,
      image: { key: nextKey.current++, localUrl: URL.createObjectURL(file), path: null, uploading: true } as KudoImage,
    }));
    if (queued.length === 0) return;
    commit([...current.current, ...queued.map((item) => item.image)]);

    for (const { file, image } of queued) {
      const body = new FormData();
      body.set("file", file);
      let result: Awaited<ReturnType<typeof uploadKudoImage>> | null = null;
      try {
        result = await uploadKudoImage(body);
      } catch {
        result = null;
      }
      if (disposed.current) {
        if (result?.ok) discard([result.path]);
        continue;
      }
      if (!current.current.some((item) => item.key === image.key)) {
        if (result?.ok) discard([result.path]);
        continue;
      }
      if (result?.ok) {
        commit(current.current.map((item) => (item.key === image.key ? { ...item, path: result.path, uploading: false } : item)));
      } else {
        URL.revokeObjectURL(image.localUrl);
        commit(current.current.filter((item) => item.key !== image.key));
        setError(result && result.reason !== "failed" ? messages.imageError : messages.imageUploadFailed);
      }
    }
  }

  function remove(key: number) {
    const target = current.current.find((item) => item.key === key);
    if (target) {
      URL.revokeObjectURL(target.localUrl);
      if (target.path) discard([target.path]);
    }
    commit(current.current.filter((item) => item.key !== key));
    setError(null);
  }

  function discardUploaded() {
    discard(current.current.flatMap((image) => (image.path ? [image.path] : [])));
  }

  return { images, error, addFiles, remove, discardUploaded };
}
