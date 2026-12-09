import { cookies } from "next/headers";
import { LOCALE_COOKIE, toLocale, type Locale } from "./locale";

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return toLocale(cookieStore.get(LOCALE_COOKIE)?.value);
}
