import type { AwardCategory } from "@/lib/awards/award-categories";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import type { Locale } from "@/lib/i18n/locale";
import { AwardsSection } from "./awards-section";
import { HeroSection } from "./hero-section";
import { KudosPromoSection } from "./kudos-promo-section";
import { RootFurtherSection } from "./root-further-section";

type HomeScreenProps = {
  locale: Locale;
  messages: HomeMessages;
  awards: AwardCategory[];
  eventStartAt: string;
  eventDateLabel: string;
};

export function HomeScreen({ locale, messages, awards, eventStartAt, eventDateLabel }: HomeScreenProps) {
  return (
    <div className="relative isolate flex flex-col gap-16 overflow-x-clip pb-16 xl:gap-[120px] xl:pb-[124px]">
      <HeroSection messages={messages} eventStartAt={eventStartAt} eventDateLabel={eventDateLabel} />
      <RootFurtherSection messages={messages} />
      <AwardsSection awards={awards} locale={locale} messages={messages} />
      <KudosPromoSection messages={messages} />
    </div>
  );
}
