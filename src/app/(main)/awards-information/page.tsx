import { AwardsScreen } from "@/app/(main)/awards-information/_components/awards-screen";
import { AWARD_CATEGORIES } from "@/lib/awards/award-categories";
import { AWARD_DETAILS } from "@/lib/awards/award-details";
import { getAwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import { getHomeMessages } from "@/lib/i18n/home-messages";
import { getRequestLocale } from "@/lib/i18n/get-request-locale";

export const instant = false;

export default async function AwardsInformationPage() {
  const locale = await getRequestLocale();

  return (
    <AwardsScreen
      locale={locale}
      messages={getAwardsPageMessages(locale)}
      homeMessages={getHomeMessages(locale)}
      awards={AWARD_CATEGORIES}
      details={AWARD_DETAILS}
    />
  );
}
