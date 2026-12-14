"use client";

import Image from "next/image";
import { useRef } from "react";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import { KUDO_MAX_IMAGES } from "@/lib/kudos/validate-kudo-draft";
import { FieldLabel } from "./field-label";
import { KUDO_IMAGE_ACCEPT, type KudoImage } from "./use-kudo-images";
import { ADD_BUTTON_CLASS } from "./write-kudo-styles";

type ImagePickerProps = {
  messages: WriteKudoMessages;
  images: KudoImage[];
  error: string | null;
  onAdd: (files: File[]) => void;
  onRemove: (key: number) => void;
};

export function ImagePicker({ messages, images, error, onAdd, onRemove }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="group flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <FieldLabel className="md:w-[74px] md:pt-0">{messages.imageLabel}</FieldLabel>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
        {images.map((image) => (
          <div
            key={image.key}
            data-testid="kudo-image-thumb"
            data-uploading={image.uploading ? "true" : undefined}
            className="relative size-20 shrink-0"
          >
            <Image
              src={image.localUrl}
              alt=""
              width={80}
              height={80}
              unoptimized
              className={`size-20 rounded border border-[#FFEA9E] object-cover transition-opacity duration-200 motion-reduce:transition-none ${image.uploading ? "opacity-50" : ""}`}
            />
            <button
              type="button"
              aria-label={messages.removeImage}
              onClick={() => onRemove(image.key)}
              className="absolute -top-2 -right-2 rounded-full transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#998C5F] motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              <Image src="/write-kudo/icon-remove-image.svg" alt="" width={20} height={20} />
            </button>
          </div>
        ))}
        {images.length < KUDO_MAX_IMAGES ? (
          <button
            type="button"
            data-testid="image-add"
            aria-label={messages.addImage}
            onClick={() => inputRef.current?.click()}
            className={ADD_BUTTON_CLASS}
          >
            <Image src="/write-kudo/icon-plus.svg" alt="" width={24} height={24} />
            <span className="flex flex-col">
              <span className="text-base leading-6 font-bold text-[#00101A]">{messages.imageButton}</span>
              <span className="text-[11px] leading-4 font-bold tracking-[0.5px] text-[#999999]">{messages.maxFive}</span>
            </span>
          </button>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          data-testid="kudo-image-input"
          accept={KUDO_IMAGE_ACCEPT}
          multiple
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => {
            onAdd(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        {error ? (
          <p data-testid="kudo-image-error" role="status" className="basis-full text-sm leading-5 font-bold text-[#CF1322]">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
