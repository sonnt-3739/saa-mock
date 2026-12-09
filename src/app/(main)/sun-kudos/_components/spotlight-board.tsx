"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { Locale } from "@/lib/i18n/locale";
import type { SpotlightData, SpotlightRecipient } from "@/lib/kudos/kudo-board-types";
import { computeNamePositions, matchesSunnerQuery, nameFontSize } from "@/lib/kudos/spotlight-layout";
import { SpotlightNameButton } from "./spotlight-name-button";
import { SpotlightSearch } from "./spotlight-search";
import { SpotlightTicker } from "./spotlight-ticker";
import { useSpotlightPanZoom } from "./use-spotlight-pan-zoom";

type SpotlightBoardProps = {
  data: SpotlightData;
  messages: KudosBoardMessages;
  locale: Locale;
};

export function SpotlightBoard({ data, messages }: SpotlightBoardProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { enabled, zoom, offset, dragging, toggle, attachViewport, handlers } = useSpotlightPanZoom();

  const positions = useMemo(
    () => computeNamePositions(data.recipients.map((recipient) => recipient.profileId)),
    [data.recipients],
  );
  const counts = useMemo(() => {
    const values = data.recipients.map((recipient) => recipient.kudoCount);
    return { min: Math.min(...values), max: Math.max(...values) };
  }, [data.recipients]);
  const hasQuery = query.trim() !== "";
  const openLatest = (recipient: SpotlightRecipient) => router.push(`/sun-kudos/${recipient.latestKudoId}`);

  return (
    <div
      data-testid="spotlight-board"
      className="relative h-[420px] w-full md:h-[548px] overflow-hidden rounded-[47px] border border-[#998C5F] bg-[#00101A]"
    >
      {/* eslint-disable @next/next/no-img-element */}
      <img src="/sun-kudos/spotlight-ribbon-background.png" alt="" className="absolute inset-0 size-full object-cover" />
      <img src="/sun-kudos/spotlight-background.png" alt="" className="absolute top-0 left-0 h-full w-[92%] object-cover" />
      {/* eslint-enable @next/next/no-img-element */}

      <div
        ref={attachViewport}
        data-testid="spotlight-canvas"
        data-zoom={String(zoom)}
        {...handlers}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          touchAction: enabled ? "none" : undefined,
        }}
        className={`absolute inset-0 origin-center ${enabled ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
      >
        {data.recipients.map((recipient) => (
          <SpotlightNameButton
            key={recipient.profileId}
            recipient={recipient}
            position={positions.get(recipient.profileId) ?? { left: 50, top: 50 }}
            fontSize={nameFontSize(recipient.kudoCount, counts.min, counts.max)}
            match={hasQuery ? matchesSunnerQuery(recipient.name, query) : null}
            receivedAtLabel={messages.receivedAt}
            onOpen={openLatest}
          />
        ))}
      </div>

      {data.recipients.length === 0 ? (
        <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-base font-bold text-white">
          {messages.emptyKudos}
        </p>
      ) : null}

      <SpotlightSearch
        value={query}
        label={messages.spotlightSearchLabel}
        placeholder={messages.spotlightSearchPlaceholder}
        onChange={setQuery}
      />

      <p
        data-testid="spotlight-total"
        className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2 text-2xl leading-8 md:top-[14px] md:text-4xl md:leading-[44px] font-bold whitespace-nowrap text-white"
      >
        {`${data.totalKudos} ${messages.spotlightTotalSuffix}`}
      </p>

      <SpotlightTicker receipts={data.recentReceipts} suffix={messages.receivedNewKudo} />

      <button
        type="button"
        data-testid="spotlight-pan-zoom"
        aria-label={messages.panZoom}
        aria-pressed={enabled}
        title={messages.panZoom}
        onClick={toggle}
        className={`absolute right-4 bottom-4 z-20 flex size-[30px] cursor-pointer items-center justify-center rounded transition-[background-color,transform] duration-200 ease-out active:scale-90 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-[#FFEA9E] md:right-[38px] md:bottom-[47px] ${enabled ? "bg-[#FFEA9E1A] ring-1 ring-[#FFEA9E]" : "hover:bg-white/10"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sun-kudos/icon-pan-zoom.svg" alt="" width={30} height={30} className="size-[30px]" />
      </button>
    </div>
  );
}
