"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadMoreKudos } from "@/app/(main)/sun-kudos/kudo-board-actions";
import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoFeedPage } from "@/lib/kudos/kudo-board-types";
import type { Locale } from "@/lib/i18n/locale";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import { KudoCard } from "./kudo-card";

type AllKudosFeedProps = {
  initialPage: KudoFeedPage;
  filters: KudoBoardFilters;
  messages: KudosBoardMessages;
  locale: Locale;
};

export function AllKudosFeed({ initialPage, filters, messages, locale }: AllKudosFeedProps) {
  const [items, setItems] = useState(initialPage.items);
  const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !nextCursor) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const page = await loadMoreKudos(filters, nextCursor);
      setItems((current) => {
        const seen = new Set(current.map((kudo) => kudo.id));
        return [...current, ...page.items.filter((kudo) => !seen.has(kudo.id))];
      });
      setNextCursor(page.nextCursor);
    } catch {
      setNextCursor(null);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [filters, nextCursor]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !nextCursor) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadMore();
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [nextCursor, loadMore]);

  if (items.length === 0) {
    return (
      <div data-testid="all-kudos-list">
        <p className="py-10 text-center text-base leading-6 font-bold text-white">{messages.emptyKudos}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <ul data-testid="all-kudos-list" className="m-0 flex list-none flex-col gap-6 p-0">
        {items.map((kudo) => (
          <li key={kudo.id}>
            <KudoCard kudo={kudo} variant="feed" messages={messages} locale={locale} filters={filters} />
          </li>
        ))}
      </ul>
      {nextCursor ? <div ref={sentinelRef} data-testid="all-kudos-sentinel" className="h-px w-full" /> : null}
      {loading ? (
        <p role="status" className="text-center text-base leading-6 font-bold text-white">
          {messages.loadingMore}
        </p>
      ) : null}
    </div>
  );
}
