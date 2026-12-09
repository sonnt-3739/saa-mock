import Image from "next/image";
import type { AwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import type { HomeMessages } from "@/lib/i18n/home-messages";

type AwardsHeroProps = {
  messages: AwardsPageMessages;
  homeMessages: HomeMessages;
};

export function AwardsHero({ messages, homeMessages }: AwardsHeroProps) {
  return (
    <section className="relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-20 -z-10 h-[547px]">
        <Image
          src="/images/awards/hero-background.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[627px] bg-[linear-gradient(to_top,rgba(0,16,26,0.92)_0%,rgba(0,19,32,0)_52.8%)]"
      />
      <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-4 pt-28 md:px-12 xl:gap-[120px] xl:px-0 xl:pt-[184px]">
        <Image
          src="/images/login/root-further-logo.png"
          alt={homeMessages.rootFurtherAlt}
          width={338}
          height={150}
          priority
          className="h-auto w-[338px] max-w-full"
        />
        <div className="flex flex-col gap-4 text-center">
          <p className="text-2xl font-bold leading-8 text-white">{messages.heroSubtitle}</p>
          <div className="h-px bg-[#2E3940]" />
          <h1 className="text-4xl font-bold leading-[44px] text-[#FFEA9E] md:text-[57px] md:leading-[64px] md:tracking-[-0.25px]">
            {messages.title}
          </h1>
        </div>
      </div>
    </section>
  );
}
