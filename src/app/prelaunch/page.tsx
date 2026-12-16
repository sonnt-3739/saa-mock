import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { PrelaunchScreen } from "@/app/prelaunch/_components/prelaunch-screen";
import { AFTER_LOGIN_PATH } from "@/lib/auth/auth-routes";
import { isBeforeLaunch } from "@/lib/auth/prelaunch-gate";
import { getSiteLaunchAt } from "@/lib/event/site-launch-config";
import { getPrelaunchMessages } from "@/lib/i18n/prelaunch-messages";
import { getRequestLocale } from "@/lib/i18n/get-request-locale";

export const instant = false;

export const metadata: Metadata = { title: "SAA 2025" };

export default async function PrelaunchPage() {
  await connection();
  const launchAt = getSiteLaunchAt();
  if (!isBeforeLaunch(new Date(), launchAt)) redirect(AFTER_LOGIN_PATH);

  const locale = await getRequestLocale();
  return <PrelaunchScreen launchAt={launchAt.toISOString()} messages={getPrelaunchMessages(locale)} />;
}
