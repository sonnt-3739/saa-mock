import type { SpotlightData } from "@/lib/kudos/kudo-board-types";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import type { Locale } from "@/lib/i18n/locale";
import { KudoSectionHeader } from "./kudo-section-header";
import { SpotlightBoard } from "./spotlight-board";

type SpotlightSectionProps = {
  data: SpotlightData;
  messages: KudosBoardMessages;
  locale: Locale;
};

export function SpotlightSection({ data, messages, locale }: SpotlightSectionProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1157px] flex-col gap-10 px-4 md:gap-[63px] md:px-8 xl:mt-24 xl:px-0 xl:pt-4 xl:pb-[35px]">
      <KudoSectionHeader subtitle={messages.eventSubtitle} title={messages.spotlightTitle} />
      <SpotlightBoard data={data} messages={messages} locale={locale} />
    </section>
  );
}
