import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AllKudosSection } from "@/app/(main)/sun-kudos/_components/all-kudos-section";
import { HighlightKudosSection } from "@/app/(main)/sun-kudos/_components/highlight-kudos-section";
import { KudoHeartStoreProvider } from "@/app/(main)/sun-kudos/_components/kudo-heart-store";
import { KudoToastProvider } from "@/app/(main)/sun-kudos/_components/kudo-toast-provider";
import { KudosHero } from "@/app/(main)/sun-kudos/_components/kudos-hero";
import { SpotlightSection } from "@/app/(main)/sun-kudos/_components/spotlight-section";
import { WriteKudoLauncher } from "@/app/(main)/sun-kudos/_components/write-kudo/write-kudo-launcher";
import { LOGIN_PATH } from "@/lib/auth/auth-routes";
import { getKudosBoardMessages } from "@/lib/i18n/kudos-board-messages";
import { getRequestLocale } from "@/lib/i18n/get-request-locale";
import { getWriteKudoMessages } from "@/lib/i18n/write-kudo-messages";
import {
  fetchHighlightKudos,
  fetchKudoFeedPage,
  fetchKudoFilterOptions,
  fetchMyKudoSummary,
  fetchRecentGiftAwards,
  fetchSpotlight,
} from "@/lib/kudos/fetch-kudo-board-data";
import { kudoBoardFilterQuery, kudoComposeHref, parseKudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

export const instant = false;

type SunKudosPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SunKudosPage({ searchParams }: SunKudosPageProps) {
  await connection();
  const supabase = await createServerSupabaseClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) redirect(LOGIN_PATH);

  const [locale, params, options] = await Promise.all([
    getRequestLocale(),
    searchParams,
    fetchKudoFilterOptions(supabase),
  ]);
  const filters = parseKudoBoardFilters(params, {
    hashtagIds: options.hashtags.map((h) => h.id),
    departmentIds: options.departments.map((d) => d.id),
  });
  const [highlights, firstPage, spotlight, summary, giftAwards] = await Promise.all([
    fetchHighlightKudos(supabase, filters),
    fetchKudoFeedPage(supabase, filters, null),
    fetchSpotlight(supabase),
    fetchMyKudoSummary(supabase),
    fetchRecentGiftAwards(supabase),
  ]);
  const messages = getKudosBoardMessages(locale);
  const filterKey = kudoBoardFilterQuery(filters) || "all";
  const boardKey = `${filterKey}-${firstPage.items[0]?.id ?? "empty"}`;

  return (
    <KudoToastProvider>
      <KudoHeartStoreProvider resetKey={boardKey}>
        <KudosHero messages={messages} composeHref={kudoComposeHref(filters)} />
        <div className="mt-16 flex flex-col gap-20 pb-24 md:gap-30">
          <HighlightKudosSection
            key={`highlight-${filterKey}`}
            kudos={highlights}
            filters={filters}
            hashtagOptions={options.hashtags}
            departmentOptions={options.departments}
            messages={messages}
            locale={locale}
          />
          <SpotlightSection data={spotlight} messages={messages} locale={locale} />
          <AllKudosSection
            key={`feed-${boardKey}`}
            initialPage={firstPage}
            filters={filters}
            summary={summary}
            giftAwards={giftAwards}
            messages={messages}
            locale={locale}
          />
        </div>
        <WriteKudoLauncher messages={getWriteKudoMessages(locale)} hashtagOptions={options.hashtags} />
      </KudoHeartStoreProvider>
    </KudoToastProvider>
  );
}
