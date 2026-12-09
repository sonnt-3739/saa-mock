import type { AwardCategory } from "@/lib/awards/award-categories";
import type { AwardDetail } from "@/lib/awards/award-details";
import type { AwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import type { Locale } from "@/lib/i18n/locale";
import { AwardDetailCard } from "./award-detail-card";

type AwardDetailListProps = {
  awards: AwardCategory[];
  details: AwardDetail[];
  locale: Locale;
  messages: AwardsPageMessages;
};

export function AwardDetailList({ awards, details, locale, messages }: AwardDetailListProps) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-12 lg:max-w-[856px] xl:gap-20">
      {details.map((detail, index) => {
        const award = awards.find((candidate) => candidate.slug === detail.slug);
        if (!award) return null;
        return (
          <AwardDetailCard
            key={detail.slug}
            award={award}
            detail={detail}
            locale={locale}
            messages={messages}
            pictureOnLeft={index % 2 === 0}
            showDivider={index < details.length - 1}
          />
        );
      })}
    </div>
  );
}
