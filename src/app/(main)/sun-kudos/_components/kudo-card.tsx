"use client";

import Link from "next/link";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { Locale } from "@/lib/i18n/locale";
import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoCardData } from "@/lib/kudos/kudo-board-types";
import { formatKudoTime } from "@/lib/kudos/format-kudo-time";
import { KudoArrowOutwardIcon, KudoPenIcon, KudoSendIcon } from "./kudo-card-icons";
import { KudoCardImages } from "./kudo-card-images";
import { KudoCardPerson } from "./kudo-card-person";
import { KudoCopyLinkButton } from "./kudo-copy-link-button";
import { KudoHashtagChips } from "./kudo-hashtag-chips";
import { KudoHeartButton } from "./kudo-heart-button";
import { KudoRichContentView } from "./kudo-rich-content-view";

type KudoCardProps = {
  kudo: KudoCardData;
  variant: "highlight" | "feed";
  messages: KudosBoardMessages;
  locale: Locale;
  filters: KudoBoardFilters;
};

export function KudoCard({ kudo, variant, messages, locale, filters }: KudoCardProps) {
  const isFeed = variant === "feed";
  const detailHref = `/sun-kudos/${kudo.id}`;

  return (
    <article
      data-kudo-id={kudo.id}
      data-testid={isFeed ? "kudo-card" : undefined}
      className={
        isFeed
          ? "flex w-full max-w-[680px] flex-col gap-4 rounded-3xl bg-[#FFF8E1] p-5 pb-4 sm:p-10 sm:pb-4"
          : "flex w-[528px] max-w-full flex-col gap-4 rounded-2xl border border-[#FFEA9E] bg-[#FFF8E1] p-6 pb-4"
      }
    >
      <div className="relative flex justify-between">
        <KudoCardPerson person={kudo.sender} fallbackName={messages.anonymousSender} />
        <KudoSendIcon className="absolute top-4 left-1/2 -translate-x-1/2 text-[#00101A]" />
        <KudoCardPerson person={kudo.receiver} fallbackName={messages.anonymousSender} />
      </div>

      <div className="h-px w-full bg-[#FFEA9E]" />

      <div className="flex flex-col gap-4">
        <time dateTime={kudo.createdAt} className="text-base leading-6 font-bold tracking-[0.5px] text-[#999999]">
          {formatKudoTime(kudo.createdAt)}
        </time>

        <div className="flex min-h-6 items-center justify-center gap-2">
          <p className="flex-1 text-center text-base leading-6 font-bold tracking-[0.5px] text-[#00101A]">{kudo.title}</p>
          {isFeed && kudo.isSentByMe ? <KudoPenIcon className="size-8 shrink-0 p-1 text-[#00101A]" /> : null}
        </div>

        <div
          className={`relative rounded-xl border border-[#FFEA9E] bg-[#FFEA9E]/40 px-4 py-4 text-xl leading-8 font-bold text-[#00101A] transition-[background-color,box-shadow] duration-200 has-[>a:hover]:bg-[#FFEA9E]/60 motion-reduce:transition-none has-[>a:focus-visible]:outline-2 has-[>a:focus-visible]:outline-offset-2 has-[>a:focus-visible]:outline-[#00101A] sm:px-6 ${isFeed ? "" : "min-h-[120px]"}`}
        >
          <Link href={detailHref} aria-label={`${messages.viewDetail}: ${kudo.title}`} className="absolute inset-0 rounded-xl outline-none" />
          <div className={`text-justify break-words ${isFeed ? "line-clamp-5" : "line-clamp-3"}`}>
            {kudo.contentJson ? <KudoRichContentView doc={kudo.contentJson} /> : kudo.content}
          </div>
        </div>

        {isFeed ? <KudoCardImages images={kudo.images} alt={kudo.title} /> : null}

        <KudoHashtagChips hashtags={kudo.hashtags} filters={filters} variant={variant} />
      </div>

      <div className="h-px w-full bg-[#FFEA9E]" />

      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2">
        <KudoHeartButton
          kudoId={kudo.id}
          initialLiked={kudo.likedByMe}
          initialCount={kudo.heartCount}
          disabled={kudo.isSentByMe}
          label={messages.heartLabel}
          failedMessage={messages.heartFailed}
          locale={locale}
        />
        <div className="flex items-center gap-2">
          <KudoCopyLinkButton
            kudoId={kudo.id}
            label={messages.copyLink}
            copiedMessage={messages.linkCopied}
            failedMessage={messages.copyFailed}
          />
          {isFeed ? null : (
            <Link
              href={detailHref}
              className="flex h-14 items-center gap-1 rounded px-3 text-base leading-6 font-bold tracking-[0.15px] text-[#00101A] transition-[background-color,transform] duration-200 ease-out hover:bg-[#FFEA9E]/60 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00101A] sm:px-4"
            >
              {messages.viewDetail}
              <KudoArrowOutwardIcon />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
