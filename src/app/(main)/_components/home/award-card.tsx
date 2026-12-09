import Image from "next/image";
import Link from "next/link";
import { getAwardDetailsHref, type AwardCategory } from "@/lib/awards/award-categories";
import type { Locale } from "@/lib/i18n/locale";
import { ArrowUpRightIcon } from "./arrow-up-right-icon";

type AwardCardProps = {
  award: AwardCategory;
  locale: Locale;
  detailsLabel: string;
};

export function AwardCard({ award, locale, detailsLabel }: AwardCardProps) {
  const href = getAwardDetailsHref(award.slug);

  return (
    <article data-testid={`award-card-${award.slug}`} className="flex w-full max-w-[336px] flex-col gap-6">
      <Link
        href={href}
        className="relative block aspect-square w-full rounded-3xl transition-[transform,filter] duration-300 hover:-translate-y-1 hover:[filter:drop-shadow(0_0_14px_#FAE287)] focus-visible:-translate-y-1 focus-visible:[filter:drop-shadow(0_0_14px_#FAE287)] focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0"
      >
        <Image
          src={award.imageSrc}
          alt={award.title}
          width={348}
          height={350}
          sizes="348px"
          className="absolute -left-1.5 -top-1.5 h-auto w-[calc(100%+12px)] max-w-none"
        />
      </Link>
      <div className="flex flex-col gap-1">
        <h3 className="text-2xl font-normal leading-8 text-[#FFEA9E]">
          <Link href={href} className="hover:underline focus-visible:underline focus-visible:outline-none">
            {award.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-base leading-6 tracking-[0.5px] text-white">{award.description[locale]}</p>
        <Link
          href={href}
          className="flex w-fit items-center gap-1 rounded py-4 text-base font-medium leading-6 tracking-[0.15px] text-white transition-colors duration-200 hover:text-[#FFEA9E] focus-visible:text-[#FFEA9E] focus-visible:outline-none"
        >
          {detailsLabel}
          <ArrowUpRightIcon />
        </Link>
      </div>
    </article>
  );
}
