import { KudosPromoSection } from "@/app/(main)/_components/home/kudos-promo-section";
import type { AwardCategory } from "@/lib/awards/award-categories";
import type { AwardDetail } from "@/lib/awards/award-details";
import type { AwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import type { Locale } from "@/lib/i18n/locale";
import { AwardCategoryNav } from "./award-category-nav";
import { AwardDetailList } from "./award-detail-list";
import { AwardsHero } from "./awards-hero";

type AwardsScreenProps = {
  locale: Locale;
  messages: AwardsPageMessages;
  homeMessages: HomeMessages;
  awards: AwardCategory[];
  details: AwardDetail[];
};

export function AwardsScreen({ locale, messages, homeMessages, awards, details }: AwardsScreenProps) {
  return (
    <div className="relative isolate flex flex-col gap-10 overflow-x-clip pb-16 xl:gap-[120px] xl:pb-24">
      <AwardsHero messages={messages} homeMessages={homeMessages} />
      <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-6 px-4 md:px-12 lg:flex-row lg:items-start lg:gap-8 xl:gap-[121px] xl:px-0">
        <AwardCategoryNav label={messages.categoryNavLabel} details={details} />
        <AwardDetailList awards={awards} details={details} locale={locale} messages={messages} />
      </div>
      <KudosPromoSection messages={homeMessages} layout="full" />
    </div>
  );
}
