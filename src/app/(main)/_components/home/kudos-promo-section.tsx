import Image from "next/image";
import Link from "next/link";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import { ArrowUpRightIcon } from "./arrow-up-right-icon";

const LAYOUTS = {
  inset: {
    section: "max-w-[1224px]",
    card: "lg:h-[500px] lg:max-w-[1120px] lg:p-0",
    content: "lg:absolute lg:left-16 lg:top-[45.6px] lg:w-[457px]",
    logo: "lg:absolute lg:left-[672px] lg:top-[215px] lg:mt-0",
    imageSizes: "(min-width: 1280px) 1120px, 100vw",
  },
  full: {
    section: "max-w-[1152px]",
    card: "xl:h-[500px] xl:p-0",
    content: "xl:absolute xl:left-[66px] xl:top-[46px] xl:w-[457px]",
    logo: "xl:absolute xl:left-[691px] xl:top-[215px] xl:mt-0",
    imageSizes: "(min-width: 1280px) 1152px, 100vw",
  },
} as const;

type KudosPromoSectionProps = { messages: HomeMessages; layout?: keyof typeof LAYOUTS };

export function KudosPromoSection({ messages, layout = "inset" }: KudosPromoSectionProps) {
  const classes = LAYOUTS[layout];

  return (
    <section className={`mx-auto w-full px-4 md:px-12 xl:px-0 ${classes.section}`}>
      <div
        data-testid="kudos-promo"
        className={`relative mx-auto overflow-hidden rounded-2xl bg-[#0F0F0F] px-6 py-10 ${classes.card}`}
      >
        <Image
          src="/images/home/kudos-background.png"
          alt=""
          fill
          sizes={classes.imageSizes}
          className="object-cover"
        />
        <div className={`relative flex flex-col gap-8 ${classes.content}`}>
          <div className="flex flex-col gap-4">
            <p className="text-2xl font-bold leading-8 text-white">{messages.kudosLabel}</p>
            <h2 className="text-4xl font-bold leading-[44px] text-[#FFEA9E] md:text-[57px] md:leading-[64px] md:tracking-[-0.25px]">
              {messages.kudosTitle}
            </h2>
            <div className="text-justify text-base font-bold leading-6 tracking-[0.5px] text-white">
              <p>{messages.kudosHeading}</p>
              <p>{messages.kudosBody}</p>
            </div>
          </div>
          <Link
            href="/sun-kudos"
            className="flex w-fit items-center gap-2 rounded bg-[#FFEA9E] p-4 text-base font-bold leading-6 tracking-[0.15px] text-[#00101A] transition-[filter] duration-200 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none"
          >
            {messages.details}
            <ArrowUpRightIcon />
          </Link>
        </div>
        <Image
          src="/images/home/kudos-logo.png"
          alt=""
          width={364}
          height={72}
          className={`relative mt-8 h-auto w-[364px] max-w-full ${classes.logo}`}
        />
      </div>
    </section>
  );
}
