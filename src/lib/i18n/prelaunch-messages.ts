import type { Locale } from "./locale";

export type PrelaunchMessages = { title: string; days: string; hours: string; minutes: string };

const PRELAUNCH_MESSAGES: Record<Locale, PrelaunchMessages> = {
  vi: { title: "Sự kiện sẽ bắt đầu sau", days: "DAYS", hours: "HOURS", minutes: "MINUTES" },
  en: { title: "Event starts in", days: "DAYS", hours: "HOURS", minutes: "MINUTES" },
};

export function getPrelaunchMessages(locale: Locale): PrelaunchMessages {
  return PRELAUNCH_MESSAGES[locale];
}
