import type { Locale } from "@/lib/i18n/locale";

export type AwardCategory = {
  slug: string;
  title: string;
  imageSrc: string;
  description: Record<Locale, string>;
};

export const AWARDS_INFORMATION_PATH = "/awards-information";

const MANAGER_DESCRIPTION: Record<Locale, string> = {
  vi: "Vinh danh người quản lý có năng lực quản lý tốt, dẫn dắt đội nhóm",
  en: "Honoring managers with strong management skills who lead their teams well",
};

export const AWARD_CATEGORIES: AwardCategory[] = [
  {
    slug: "top-talent",
    title: "Top Talent",
    imageSrc: "/images/home/award-top-talent.png",
    description: {
      vi: "Vinh danh top cá nhân xuất sắc trên mọi phương diện",
      en: "Honoring the top individuals who excel in every aspect",
    },
  },
  {
    slug: "top-project",
    title: "Top Project",
    imageSrc: "/images/home/award-top-project.png",
    description: {
      vi: "Vinh danh dự án xuất sắc trên mọi phương diện, dự án có doanh thu nổi bật",
      en: "Honoring projects that excel in every aspect and deliver outstanding revenue",
    },
  },
  {
    slug: "top-project-leader",
    title: "Top Project Leader",
    imageSrc: "/images/home/award-top-project-leader.png",
    description: {
      vi: "Vinh danh người quản lý truyền cảm hứng và dẫn dắt dự án bứt phá,",
      en: "Honoring managers who inspire and lead their projects to breakthroughs",
    },
  },
  { slug: "best-manager", title: "Best Manager", imageSrc: "/images/home/award-best-manager.png", description: MANAGER_DESCRIPTION },
  {
    slug: "signature-2025-creator",
    title: "Signature 2025 - Creator",
    imageSrc: "/images/home/award-signature-2025-creator.png",
    description: MANAGER_DESCRIPTION,
  },
  { slug: "mvp", title: "MVP (Most Valuable Person)", imageSrc: "/images/home/award-mvp.png", description: MANAGER_DESCRIPTION },
];

export function getAwardDetailsHref(slug: string): string {
  return `${AWARDS_INFORMATION_PATH}#${slug}`;
}
