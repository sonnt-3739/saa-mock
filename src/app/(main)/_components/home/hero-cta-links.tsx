import Link from "next/link";
import type { HomeMessages } from "@/lib/i18n/home-messages";
import { ArrowUpRightIcon } from "./arrow-up-right-icon";

const CTA_CLASS =
  "flex items-center gap-2 rounded-lg border border-[#998C5F] bg-[#FFEA9E1A] px-6 py-4 text-[22px] font-bold leading-7 text-white transition-colors duration-200 hover:border-[#FFEA9E] hover:bg-[#FFEA9E] hover:text-[#00101A] focus-visible:border-[#FFEA9E] focus-visible:bg-[#FFEA9E] focus-visible:text-[#00101A] focus-visible:outline-none motion-reduce:transition-none";

export function HeroCtaLinks({ messages }: { messages: HomeMessages }) {
  return (
    <div className="flex flex-wrap gap-4 md:gap-10">
      <Link href="/awards-information" className={CTA_CLASS}>
        {messages.aboutAwards}
        <ArrowUpRightIcon />
      </Link>
      <Link href="/sun-kudos" className={CTA_CLASS}>
        {messages.aboutKudos}
        <ArrowUpRightIcon />
      </Link>
    </div>
  );
}
