import type { Locale } from "./locale";

export type PlaceholderPageKey = "sunKudos" | "standards" | "profile" | "rules" | "writeKudos" | "kudoDetail";

const PLACEHOLDER_TITLES: Record<Locale, Record<PlaceholderPageKey, string>> = {
  vi: {
    sunKudos: "Sun* Kudos",
    standards: "Tiêu chuẩn chung",
    profile: "Profile",
    rules: "Thể lệ",
    writeKudos: "Viết KUDOS",
    kudoDetail: "Chi tiết Kudos",
  },
  en: {
    sunKudos: "Sun* Kudos",
    standards: "General Standards",
    profile: "Profile",
    rules: "Rules",
    writeKudos: "Write KUDOS",
    kudoDetail: "Kudos details",
  },
};

const COMING_SOON_NOTE: Record<Locale, string> = {
  vi: "Trang này đang được xây dựng.",
  en: "This page is under construction.",
};

export function getPlaceholderPageMessages(locale: Locale, key: PlaceholderPageKey) {
  return { title: PLACEHOLDER_TITLES[locale][key], note: COMING_SOON_NOTE[locale] };
}
