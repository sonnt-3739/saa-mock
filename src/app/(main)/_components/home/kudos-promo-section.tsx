import Image from "next/image";
import Link from "next/link";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import { ArrowUpRightIcon } from "./arrow-up-right-icon";

export function KudosPromoSection({ messages }: { messages: HomeMessages }) {
  return (
    <section className="mx-auto w-full max-w-[1224px] px-4 md:px-12 xl:px-0">
      <div
        data-testid="kudos-promo"
        className="relative mx-auto overflow-hidden rounded-2xl bg-[#0F0F0F] px-6 py-10 lg:h-[500px] lg:max-w-[1120px] lg:p-0"
      >
        <Image
          src="/images/home/kudos-background.png"
          alt=""
          fill
          sizes="(min-width: 1280px) 1120px, 100vw"
          className="object-cover"
        />
        <div className="relative flex flex-col gap-8 lg:absolute lg:left-16 lg:top-[45.6px] lg:w-[457px]">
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
          className="relative mt-8 h-auto w-[364px] max-w-full lg:absolute lg:left-[672px] lg:top-[215px] lg:mt-0"
        />
      </div>
    </section>
  );
}
