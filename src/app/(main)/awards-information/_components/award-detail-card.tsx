import Image from "next/image";
import type { AwardCategory } from "@/lib/awards/award-categories";
import type { AwardDetail } from "@/lib/awards/award-details";
import type { Locale } from "@/lib/i18n/locale";
import type { AwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import { AwardDivider, AwardPrizes, AwardQuantityRow } from "./award-detail-facts";
import { AwardMaskIcon } from "./award-mask-icon";

type AwardDetailCardProps = {
  award: AwardCategory;
  detail: AwardDetail;
  locale: Locale;
  messages: AwardsPageMessages;
  pictureOnLeft: boolean;
  showDivider: boolean;
};

export function AwardDetailCard({ award, detail, locale, messages, pictureOnLeft, showDivider }: AwardDetailCardProps) {
  const { paragraphs, unit, prizes } = detail.content[locale];
  const titleId = `${detail.slug}-title`;
  const alignClass = detail.descriptionAlign === "justify" ? "text-justify [text-align-last:left]" : "text-left";

  return (
    <section
      id={detail.slug}
      aria-labelledby={titleId}
      className="flex scroll-mt-[184px] flex-col gap-12 lg:scroll-mt-[104px] xl:gap-20"
    >
      <div className={`flex flex-col gap-6 md:gap-10 ${pictureOnLeft ? "md:flex-row" : "md:flex-row-reverse"}`}>
        <div className="relative aspect-square w-full max-w-[336px] shrink-0 md:w-1/2">
          <Image
            src={award.imageSrc}
            alt={award.title}
            width={348}
            height={350}
            sizes="348px"
            className="absolute -left-1.5 -top-1.5 h-auto w-[calc(100%+12px)] max-w-none"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-8 md:max-w-[480px]">
          <div className="flex flex-col gap-6">
            <div className="flex items-start gap-4 text-[#FFEA9E]">
              <AwardMaskIcon name="target" className="mt-1" />
              <h2 id={titleId} className="text-2xl font-bold leading-8">
                {award.title}
              </h2>
            </div>
            <div className={`flex flex-col gap-6 text-base font-bold leading-6 tracking-[0.5px] text-white ${alignClass}`}>
              {paragraphs.map((lines) => (
                <p key={lines[0]}>
                  {lines.map((line, index) => (
                    <span key={line}>
                      {index > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </div>
          <AwardDivider />
          <AwardQuantityRow messages={messages} quantity={detail.quantity} unit={unit} />
          <AwardDivider />
          <AwardPrizes messages={messages} prizes={prizes} />
        </div>
      </div>
      {showDivider && <AwardDivider />}
    </section>
  );
}
