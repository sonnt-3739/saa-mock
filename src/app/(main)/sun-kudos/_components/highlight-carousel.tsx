"use client";

import Image from "next/image";
import { useState, type CSSProperties, type KeyboardEvent } from "react";
import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoCardData } from "@/lib/kudos/kudo-board-types";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { Locale } from "@/lib/i18n/locale";
import { HighlightPager } from "./highlight-pager";
import { KudoCard } from "./kudo-card";

type HighlightCarouselProps = {
  kudos: KudoCardData[];
  filters: KudoBoardFilters;
  messages: KudosBoardMessages;
  locale: Locale;
};

const BIG_ARROW_CLASS =
  "absolute top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded p-1.5 transition-[opacity,background-color,transform] duration-200 ease-out hover:bg-white/10 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-[#FFEA9E] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:active:scale-100 max-md:hidden md:size-20 md:p-2.5";

export function HighlightCarousel({ kudos, filters, messages, locale }: HighlightCarouselProps) {
  const [index, setIndex] = useState(0);
  const last = kudos.length - 1;
  const goPrevious = () => setIndex((current) => Math.max(0, current - 1));
  const goNext = () => setIndex((current) => Math.min(last, current + 1));

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") goPrevious();
    else if (event.key === "ArrowRight") goNext();
  }

  const regionStyle = { "--card-w": "min(528px, calc(100vw - 32px))" } as CSSProperties;
  const trackStyle = {
    "--index": index,
    transform: "translateX(calc(-1 * (var(--index) * (var(--card-w) + 24px) + var(--card-w) / 2)))",
  } as CSSProperties;

  return (
    <div className="flex flex-col gap-10">
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={messages.highlightTitle}
        data-testid="highlight-carousel"
        onKeyDown={onKeyDown}
        style={regionStyle}
        className="relative w-full overflow-hidden"
      >
        <ul
          style={trackStyle}
          className="relative left-1/2 flex w-max items-stretch gap-6 transition-transform duration-300 ease-out motion-reduce:transition-none"
        >
          {kudos.map((kudo, position) => (
            <li
              key={kudo.id}
              data-testid="highlight-card"
              data-active={position === index ? "true" : "false"}
              className="w-[var(--card-w)] shrink-0 [&>*]:h-full"
            >
              <KudoCard kudo={kudo} variant="highlight" messages={messages} locale={locale} filters={filters} />
            </li>
          ))}
        </ul>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-[calc(50%-var(--card-w)/2)] bg-gradient-to-r from-[#00101A] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[calc(50%-var(--card-w)/2)] bg-gradient-to-l from-[#00101A] to-transparent"
        />
        <button
          type="button"
          data-testid="highlight-prev"
          aria-label={messages.previousKudo}
          disabled={index === 0}
          onClick={goPrevious}
          className={`${BIG_ARROW_CLASS} left-[max(0.5rem,calc(50%-640px))]`}
        >
          <Image src="/sun-kudos/icon-arrow-left-large.svg" alt="" width={60} height={60} className="size-full" />
        </button>
        <button
          type="button"
          data-testid="highlight-next"
          aria-label={messages.nextKudo}
          disabled={index === last}
          onClick={goNext}
          className={`${BIG_ARROW_CLASS} right-[max(0.5rem,calc(50%-640px))]`}
        >
          <Image src="/sun-kudos/icon-arrow-right-large.svg" alt="" width={60} height={60} className="size-full" />
        </button>
      </div>
      <HighlightPager index={index} count={kudos.length} onPrevious={goPrevious} onNext={goNext} />
    </div>
  );
}
