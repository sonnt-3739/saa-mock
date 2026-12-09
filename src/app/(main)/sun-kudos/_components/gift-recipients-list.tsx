import Image from "next/image";
import Link from "next/link";
import type { GiftAward } from "@/lib/kudos/kudo-board-types";
import type { KudosBoardMessages } from "@/lib/i18n/kudos-board-messages";

type GiftRecipientsListProps = { awards: GiftAward[]; messages: KudosBoardMessages };

function GiftAvatar({ award }: { award: GiftAward }) {
  return (
    <Link href="/profile" aria-label={award.name} className="shrink-0 rounded-full transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#FFEA9E]">
      {award.avatarUrl ? (
        <Image
          src={award.avatarUrl}
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-full border border-white object-cover"
        />
      ) : (
        <span className="block size-16 rounded-full border border-white bg-[#2E3940]" />
      )}
    </Link>
  );
}

export function GiftRecipientsList({ awards, messages }: GiftRecipientsListProps) {
  return (
    <div
      data-testid="gift-recipients"
      className="flex min-h-0 flex-col gap-4 rounded-[17px] border border-[#998C5F] bg-[#00070C] py-6 pr-4 pl-6"
    >
      <h3 className="h-14 text-center text-[22px] leading-7 font-bold text-balance text-[#FFEA9E]">
        {messages.giftRecipientsTitle}
      </h3>
      {awards.length === 0 ? (
        <p className="py-6 text-center text-base leading-6 font-bold text-white">{messages.noData}</p>
      ) : (
        <ul className="m-0 flex max-h-96 min-h-[176px] list-none flex-col gap-4 overflow-y-auto p-0 pr-4 [scrollbar-color:#999999_transparent] [scrollbar-width:thin]">
          {awards.slice(0, 10).map((award) => (
            <li key={award.id} className="flex shrink-0 items-start gap-2">
              <GiftAvatar award={award} />
              <div className="flex min-w-0 flex-1 flex-col pt-[5px]">
                <Link href="/profile" className="truncate rounded-sm text-[22px] leading-7 font-bold text-[#FFEA9E] transition-opacity duration-200 hover:underline hover:opacity-80 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-[#FFEA9E]">
                  {award.name}
                </Link>
                <p className="text-base leading-6 font-bold tracking-[0.15px] text-white">{award.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
