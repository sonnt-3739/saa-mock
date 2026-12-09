import Image from "next/image";
import type { HeroTitle } from "@/lib/kudos/kudo-recognition-levels";

const HERO_BADGES: Record<HeroTitle, { src: string; alt: string }> = {
  new: { src: "/sun-kudos/hero-new.png", alt: "New Hero" },
  rising: { src: "/sun-kudos/hero-rising.png", alt: "Rising Hero" },
  super: { src: "/sun-kudos/hero-super.png", alt: "Super Hero" },
  legend: { src: "/sun-kudos/hero-legend.png", alt: "Legend Hero" },
};

export function KudoHeroBadge({ title }: { title: HeroTitle }) {
  const badge = HERO_BADGES[title];
  return <Image src={badge.src} alt={badge.alt} width={109} height={20} className="h-5 w-[109px] shrink-0 object-contain" />;
}
