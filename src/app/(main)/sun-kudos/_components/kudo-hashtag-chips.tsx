import Link from "next/link";
import type { KudoHashtag } from "@/lib/kudos/kudo-board-types";
import { kudoBoardFilterQuery, type KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";

const MAX_HASHTAGS = 5;

type KudoHashtagChipsProps = {
  hashtags: KudoHashtag[];
  filters: KudoBoardFilters;
  variant: "highlight" | "feed";
};

export function KudoHashtagChips({ hashtags, filters, variant }: KudoHashtagChipsProps) {
  if (hashtags.length === 0) return null;
  const clamp = variant === "highlight" ? "truncate" : "line-clamp-2";
  return (
    <p className={`${clamp} text-base leading-6 font-bold tracking-[0.5px] text-[#D4271D]`}>
      {hashtags.slice(0, MAX_HASHTAGS).map((tag, index) => (
        <span key={tag.id}>
          {index > 0 ? " " : null}
          <Link
            href={`/sun-kudos${kudoBoardFilterQuery({ ...filters, hashtagId: tag.id })}`}
            role="button"
            className="rounded-sm transition-opacity duration-200 hover:underline hover:opacity-80 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4271D]"
          >
            #{tag.label}
          </Link>
        </span>
      ))}
    </p>
  );
}
