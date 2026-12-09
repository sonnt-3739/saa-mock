import { HomeScreen } from "@/app/(main)/_components/home/home-screen";
import { AWARD_CATEGORIES } from "@/lib/awards/award-categories";
import { formatEventDate, getEventStartAt } from "@/lib/event/event-config";
import { getRequestLocale } from "@/lib/i18n/get-request-locale";
import { getHomeMessages } from "@/lib/i18n/home-messages";

export const instant = false;

export default async function HomePage() {
  const locale = await getRequestLocale();
  const eventStartAt = getEventStartAt();

  return (
    <HomeScreen
      locale={locale}
      messages={getHomeMessages(locale)}
      awards={AWARD_CATEGORIES}
      eventStartAt={eventStartAt.toISOString()}
      eventDateLabel={formatEventDate(eventStartAt)}
    />
  );
}
