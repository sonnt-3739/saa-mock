import Image from "next/image";
import type { WriteKudoMessages } from "@/lib/i18n/write-kudo-messages";

type WriteKudoFooterProps = { messages: WriteKudoMessages; sending: boolean; error: string | null; onCancel: () => void };

export function WriteKudoFooter({ messages, sending, error, onCancel }: WriteKudoFooterProps) {
  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p data-testid="write-kudo-error" role="alert" className="text-base leading-6 font-bold text-[#CF1322]">
          {error}
        </p>
      ) : null}
      <div className="flex gap-4 md:gap-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex h-[60px] w-[110px] shrink-0 md:w-[146px] items-center justify-center gap-2 rounded border border-[#998C5F] bg-[#FFEA9E1A] px-4 text-base leading-6 font-bold text-[#00101A] transition-colors duration-200 hover:bg-[#FFEA9E66] active:bg-[#FFEA9E99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#998C5F] motion-reduce:transition-none md:px-10"
        >
          {messages.cancel}
          <Image src="/write-kudo/icon-close.svg" alt="" width={24} height={24} />
        </button>
        <button
          type="submit"
          disabled={sending}
          aria-busy={sending}
          className="flex h-[60px] min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-[#FFEA9E] text-[22px] leading-7 font-bold text-[#00101A] transition-[background-color,transform] duration-200 hover:bg-[#FFE27A] active:scale-[0.99] active:bg-[#FFD966] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#998C5F] disabled:cursor-wait disabled:opacity-70 disabled:hover:bg-[#FFEA9E] disabled:active:scale-100 disabled:active:bg-[#FFEA9E] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {messages.send}
          <Image src="/write-kudo/icon-send.svg" alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
