"use client";

import { setKudoHeart } from "../kudo-board-actions";
import type { Locale } from "@/lib/i18n/locale";
import { KudoHeartIcon } from "./kudo-card-icons";
import { useKudoHeartStore } from "./kudo-heart-store";
import { useKudoToast } from "./kudo-toast-provider";

type KudoHeartButtonProps = {
  kudoId: string;
  initialLiked: boolean;
  initialCount: number;
  disabled: boolean;
  label: string;
  failedMessage: string;
  locale: Locale;
};

export function KudoHeartButton({
  kudoId,
  initialLiked,
  initialCount,
  disabled,
  label,
  failedMessage,
  locale,
}: KudoHeartButtonProps) {
  const { states, setState, pending } = useKudoHeartStore();
  const state = states[kudoId] ?? { liked: initialLiked, count: initialCount };
  const showToast = useKudoToast();

  async function toggle() {
    if (pending.has(kudoId) || disabled) return;
    pending.add(kudoId);
    const previous = state;
    const liked = !previous.liked;
    setState(kudoId, { liked, count: Math.max(0, previous.count + (liked ? 1 : -1)) });
    try {
      const result = await setKudoHeart(kudoId, liked);
      if (result.ok) setState(kudoId, { liked: result.liked, count: result.heartCount });
      else {
        setState(kudoId, previous);
        showToast(failedMessage);
      }
    } catch {
      setState(kudoId, previous);
      showToast(failedMessage);
    } finally {
      pending.delete(kudoId);
    }
  }

  const formatter = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US");

  return (
    <div className="flex h-8 items-center gap-1">
      <span data-testid="kudo-heart-count" className="text-2xl leading-8 font-bold text-[#00101A]">
        {formatter.format(state.count)}
      </span>
      <button
        type="button"
        data-testid="kudo-heart"
        aria-pressed={state.liked}
        aria-label={label}
        disabled={disabled}
        onClick={toggle}
        className={`flex size-8 items-center justify-center rounded-full transition-[color,transform] duration-200 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00101A] disabled:cursor-not-allowed disabled:opacity-50 ${
          state.liked ? "text-[#D4271D]" : "text-[#999999]"
        } ${disabled ? "" : "cursor-pointer hover:scale-110 active:scale-95 motion-reduce:hover:scale-100 motion-reduce:active:scale-100"}`}
      >
        <KudoHeartIcon />
      </button>
    </div>
  );
}
