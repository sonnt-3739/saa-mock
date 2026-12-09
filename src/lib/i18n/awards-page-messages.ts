import type { Locale } from "./locale";

export type AwardsPageMessages = {
  heroSubtitle: string;
  title: string;
  categoryNavLabel: string;
  quantityLabel: string;
  prizeLabel: string;
  orLabel: string;
};

const AWARDS_PAGE_MESSAGES: Record<Locale, AwardsPageMessages> = {
  vi: {
    heroSubtitle: "Sun* Annual Awards 2025",
    title: "Hệ thống giải thưởng SAA 2025",
    categoryNavLabel: "Hạng mục giải thưởng",
    quantityLabel: "Số lượng giải thưởng:",
    prizeLabel: "Giá trị giải thưởng:",
    orLabel: "Hoặc",
  },
  en: {
    heroSubtitle: "Sun* Annual Awards 2025",
    title: "SAA 2025 Award System",
    categoryNavLabel: "Award categories",
    quantityLabel: "Number of awards:",
    prizeLabel: "Award value:",
    orLabel: "Or",
  },
};

export function getAwardsPageMessages(locale: Locale): AwardsPageMessages {
  return AWARDS_PAGE_MESSAGES[locale];
}
