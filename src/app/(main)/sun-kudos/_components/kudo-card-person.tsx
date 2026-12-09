import Image from "next/image";
import Link from "next/link";
import type { KudoPerson } from "@/lib/kudos/kudo-board-types";
import { KudoHeroBadge } from "./kudo-hero-badge";

type KudoCardPersonProps = { person: KudoPerson; fallbackName: string };

export function KudoCardPerson({ person, fallbackName }: KudoCardPersonProps) {
  const name = person.name ?? fallbackName;
  const linked = person.id !== null;

  const identity = (
    <>
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-full border border-white bg-[#EEEEEE]">
        {person.avatarUrl ? (
          <Image src={person.avatarUrl} alt="" width={64} height={64} unoptimized className="size-full object-cover" />
        ) : null}
      </span>
      <span className="block w-full truncate text-center text-base leading-6 font-bold tracking-[0.15px] text-[#00101A]">
        {name}
      </span>
    </>
  );

  return (
    <div className="flex min-w-0 w-[235px] max-w-[48%] flex-col items-center">
      {linked ? (
        <Link href="/profile" className="flex w-full flex-col items-center gap-[13px] rounded transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00101A]">
          {identity}
        </Link>
      ) : (
        <div className="flex w-full flex-col items-center gap-[13px]">{identity}</div>
      )}
      {linked && (person.department || person.heroTitle) ? (
        <div className="mt-0.5 flex min-h-5 flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          {person.department ? (
            <span className="text-sm leading-5 font-bold tracking-[0.1px] text-[#999999]">{person.department}</span>
          ) : null}
          {person.department && person.heroTitle ? <span className="size-1 rounded-full bg-[#999999]" /> : null}
          {person.heroTitle ? <KudoHeroBadge title={person.heroTitle} /> : null}
        </div>
      ) : null}
    </div>
  );
}
