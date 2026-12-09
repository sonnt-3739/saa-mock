import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { GiftAward, KudoFeedPage, MyKudoSummary } from "@/lib/kudos/kudo-board-types";
import type { Locale } from "@/lib/i18n/locale";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import { AllKudosFeed } from "./all-kudos-feed";
import { GiftRecipientsList } from "./gift-recipients-list";
import { KudoSectionHeader } from "./kudo-section-header";
import { KudoStatsPanel } from "./kudo-stats-panel";

type AllKudosSectionProps = {
  initialPage: KudoFeedPage;
  filters: KudoBoardFilters;
  summary: MyKudoSummary;
  giftAwards: GiftAward[];
  messages: KudosBoardMessages;
  locale: Locale;
};

export function AllKudosSection({ initialPage, filters, summary, giftAwards, messages, locale }: AllKudosSectionProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-4 md:px-8 xl:px-0">
      <KudoSectionHeader subtitle={messages.eventSubtitle} title={messages.allKudosTitle} />
      <div className="flex min-w-0 flex-col items-center gap-10 lg:flex-row lg:items-start lg:gap-[50px]">
        <div className="w-full max-w-[680px] lg:w-[680px] lg:shrink-0">
          <AllKudosFeed initialPage={initialPage} filters={filters} messages={messages} locale={locale} />
        </div>
        <aside className="flex w-full max-w-[422px] flex-col gap-6 lg:sticky lg:top-[104px] lg:max-h-[calc(100dvh-128px)] lg:w-[422px] lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-width:none]">
          <KudoStatsPanel summary={summary} messages={messages} locale={locale} />
          <GiftRecipientsList awards={giftAwards} messages={messages} />
        </aside>
      </div>
    </section>
  );
}
