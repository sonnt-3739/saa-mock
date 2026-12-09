import Image from "next/image";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import { EventCountdown } from "./event-countdown";
import { EventInfo } from "./event-info";
import { HeroCtaLinks } from "./hero-cta-links";

type HeroSectionProps = {
  messages: HomeMessages;
  eventStartAt: string;
  eventDateLabel: string;
};

export function HeroSection({ messages, eventStartAt, eventDateLabel }: HeroSectionProps) {
  return (
    <section className="relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[1480px] overflow-hidden">
        <div className="relative h-[1392px]">
          <Image
            src="/images/home/keyvisual-background.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-top"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#00101A_285px,#00121D76_538px,#00132000_720px)]" />
      </div>
      <div className="mx-auto flex w-full max-w-[1224px] flex-col gap-10 px-4 pt-28 md:px-12 xl:px-0 xl:pt-[184px]">
        <Image
          src="/images/login/root-further-logo.png"
          alt={messages.rootFurtherAlt}
          width={451}
          height={200}
          priority
          className="h-auto w-[451px] max-w-full"
        />
        <div className="flex flex-col gap-4">
          <EventCountdown
            eventStartAt={eventStartAt}
            comingSoon={messages.comingSoon}
            labels={{ days: messages.days, hours: messages.hours, minutes: messages.minutes }}
          />
          <EventInfo messages={messages} eventDateLabel={eventDateLabel} />
        </div>
        <HeroCtaLinks messages={messages} />
      </div>
    </section>
  );
}
