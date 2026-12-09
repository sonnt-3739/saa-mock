import type { AwardCategory } from "@/lib/awards/award-categories";
import type { Locale } from "@/lib/i18n/locale";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import { AwardCard } from "./award-card";

type AwardsSectionProps = {
  awards: AwardCategory[];
  locale: Locale;
  messages: HomeMessages;
};

export function AwardsSection({ awards, locale, messages }: AwardsSectionProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1224px] flex-col gap-10 px-4 md:px-12 xl:gap-20 xl:px-0">
      <header className="flex flex-col gap-4">
        <p className="text-2xl font-bold leading-8 text-white">{messages.awardsCaption}</p>
        <hr className="border-0 border-t border-[#2E3940]" />
        <h2 className="text-4xl font-bold leading-[44px] text-[#FFEA9E] md:text-[57px] md:leading-[64px] md:tracking-[-0.25px]">
          {messages.awardsTitle}
        </h2>
      </header>
      <div className="grid grid-cols-1 items-start justify-items-center gap-x-12 gap-y-12 md:grid-cols-2 xl:grid-cols-3 xl:justify-items-start xl:gap-x-[108px] xl:gap-y-20">
        {awards.map((award) => (
          <AwardCard key={award.slug} award={award} locale={locale} detailsLabel={messages.details} />
        ))}
      </div>
    </section>
  );
}
