import Image from "next/image";
import type { HomeMessages } from "@/lib/i18n/home-messages";

const TEXT_CLASS = "text-justify text-base font-bold leading-8 text-white md:text-2xl";

export function RootFurtherSection({ messages }: { messages: HomeMessages }) {
  return (
    <section className="mx-auto flex w-full max-w-[1152px] flex-col gap-8 px-4 md:px-12 xl:px-0">
      <div className="flex flex-col items-center xl:-mt-[18px]">
        <Image src="/images/home/root-text.png" alt="" width={189} height={67} />
        <Image src="/images/home/further-text.png" alt="" width={290} height={67} />
      </div>
      <div className="flex flex-col gap-8">
        <div>
          {messages.storyParagraphsBeforeQuote.map((text) => (
            <p key={text} className={TEXT_CLASS}>
              {text}
            </p>
          ))}
        </div>
        <blockquote className="text-center font-bold leading-8 text-white">
          <p className="text-base md:text-2xl">{messages.quote}</p>
          <p className="text-base">{messages.quoteSource}</p>
        </blockquote>
        <div>
          {messages.storyParagraphsAfterQuote.map((text) => (
            <p key={text} className={TEXT_CLASS}>
              {text}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
