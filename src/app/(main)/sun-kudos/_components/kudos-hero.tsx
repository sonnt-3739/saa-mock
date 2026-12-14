import Image from "next/image";
import Link from "next/link";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";

type KudosHeroProps = {
  messages: KudosBoardMessages;
  composeHref: string;
};

const pillClass =
  "flex h-[72px] items-center gap-4 rounded-[68px] border border-[#998C5F] bg-[#FFEA9E]/10 px-4 text-base leading-6 font-bold tracking-[0.15px] text-white transition-[background-color,transform] duration-200 ease-out hover:bg-[#FFEA9E]/20 active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEA9E]";

export function KudosHero({ messages, composeHref }: KudosHeroProps) {
  return (
    <section className="relative isolate">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[512px]">
        <Image
          src="/sun-kudos/kv-background.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(17.5deg,#00101A_21.5%,rgba(0,19,32,0)_69.8%)]" />
      </div>
      <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-4 pt-28 md:px-12 xl:gap-16 xl:px-0 xl:pt-[184px]">
        <div className="flex flex-col gap-[10px]">
          <h1 className="text-2xl leading-9 font-bold text-[#FFEA9E] sm:text-3xl sm:leading-[44px] md:text-4xl">
            {messages.kvTitle}
          </h1>
          <Image
            src="/sun-kudos/kudos-logo.svg"
            alt=""
            width={593}
            height={104}
            priority
            className="h-auto w-[593px] max-w-full"
          />
        </div>
        <div className="flex flex-col gap-4 xl:flex-row xl:gap-8">
          <Link href={composeHref} scroll={false} className={`${pillClass} xl:w-[738px] xl:shrink-0`}>
            <Image src="/sun-kudos/icon-pen.svg" alt="" width={24} height={24} className="shrink-0" />
            <span>{messages.writePrompt}</span>
          </Link>
          <div className={`${pillClass} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#FFEA9E] xl:flex-1`}>
            <Image src="/sun-kudos/icon-search.svg" alt="" width={24} height={24} className="shrink-0" />
            <input
              type="search"
              aria-label={messages.sunnerSearchLabel}
              placeholder={messages.sunnerSearchLabel}
              className="h-full min-w-0 flex-1 bg-transparent font-bold tracking-[0.15px] text-white outline-none placeholder:text-white"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
