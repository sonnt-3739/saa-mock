import Image from "next/image";

export function SunnerAvatar({ url }: { url: string | null }) {
  return (
    <span className="relative block size-8 shrink-0 overflow-hidden rounded-full border border-white/60 bg-[#EEEEEE]">
      {url ? <Image src={url} alt="" width={32} height={32} unoptimized className="size-full object-cover" /> : null}
    </span>
  );
}
