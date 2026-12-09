"use client";

import { KudoLinkIcon } from "./kudo-card-icons";
import { useKudoToast } from "./kudo-toast-provider";

type KudoCopyLinkButtonProps = {
  kudoId: string;
  label: string;
  copiedMessage: string;
  failedMessage: string;
};

export function KudoCopyLinkButton({ kudoId, label, copiedMessage, failedMessage }: KudoCopyLinkButtonProps) {
  const showToast = useKudoToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/sun-kudos/${kudoId}`);
      showToast(copiedMessage);
    } catch {
      showToast(failedMessage);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="flex h-14 cursor-pointer items-center gap-1 rounded px-3 text-base leading-6 font-bold tracking-[0.15px] text-[#00101A] transition-[background-color,transform] duration-200 ease-out hover:bg-[#FFEA9E]/60 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00101A] sm:px-4"
    >
      {label}
      <KudoLinkIcon />
    </button>
  );
}
