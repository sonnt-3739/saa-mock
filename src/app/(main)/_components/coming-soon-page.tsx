import { getRequestLocale } from "@/lib/i18n/get-request-locale";
import { getPlaceholderPageMessages, type PlaceholderPageKey } from "@/lib/i18n/placeholder-page-messages";

export async function ComingSoonPage({ pageKey }: { pageKey: PlaceholderPageKey }) {
  const { title, note } = getPlaceholderPageMessages(await getRequestLocale(), pageKey);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[1224px] flex-col justify-center gap-4 px-4 py-32 md:px-12">
      <h1 className="text-4xl font-bold text-[#FFEA9E]">{title}</h1>
      <p className="text-base font-medium text-white">{note}</p>
    </section>
  );
}
