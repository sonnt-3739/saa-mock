import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoCardData, KudoFilterOption } from "@/lib/kudos/kudo-board-types";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { Locale } from "@/lib/i18n/locale";
import { HighlightCarousel } from "./highlight-carousel";
import { KudoFilterDropdown } from "./kudo-filter-dropdown";
import { KudoSectionHeader } from "./kudo-section-header";

type HighlightKudosSectionProps = {
  kudos: KudoCardData[];
  filters: KudoBoardFilters;
  hashtagOptions: KudoFilterOption[];
  departmentOptions: KudoFilterOption[];
  messages: KudosBoardMessages;
  locale: Locale;
};

export function HighlightKudosSection({
  kudos,
  filters,
  hashtagOptions,
  departmentOptions,
  messages,
  locale,
}: HighlightKudosSectionProps) {
  return (
    <section className="flex w-full flex-col gap-10">
      <div className="mx-auto w-full max-w-[1152px] px-4 md:px-6 xl:px-0">
        <KudoSectionHeader
          subtitle={messages.eventSubtitle}
          title={messages.highlightTitle}
          actions={
            <div className="flex flex-wrap items-center gap-3 md:gap-6">
              <KudoFilterDropdown
                kind="hashtag"
                testId="filter-hashtag"
                label={messages.filterHashtag}
                options={hashtagOptions}
                selectedId={filters.hashtagId}
                filters={filters}
              />
              <KudoFilterDropdown
                kind="department"
                testId="filter-department"
                label={messages.filterDepartment}
                options={departmentOptions}
                selectedId={filters.departmentId}
                filters={filters}
              />
            </div>
          }
        />
      </div>
      {kudos.length === 0 ? (
        <p className="mx-auto w-full max-w-[1152px] px-4 text-center text-base leading-6 font-bold text-white md:px-6 xl:px-0">
          {messages.emptyKudos}
        </p>
      ) : (
        <HighlightCarousel kudos={kudos} filters={filters} messages={messages} locale={locale} />
      )}
    </section>
  );
}
