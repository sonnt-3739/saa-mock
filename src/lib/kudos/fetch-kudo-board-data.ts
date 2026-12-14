import type { SupabaseClient } from "@supabase/supabase-js";
import type { KudoBoardFilters } from "./kudo-board-filters";
import type {
  GiftAward,
  KudoCardData,
  KudoFeedPage,
  KudoFilterOption,
  MyKudoSummary,
  SpotlightData,
} from "./kudo-board-types";
import { decodeKudoFeedCursor, encodeKudoFeedCursor } from "./kudo-feed-cursor";
import { KUDO_FEED_COLUMNS, mapKudoFeedRow, type KudoFeedRow } from "./map-kudo-feed-row";
import { KUDO_IMAGE_BUCKET, signKudoImageUrls } from "./sign-kudo-image-urls";

export const HIGHLIGHT_KUDO_COUNT = 5;
export const KUDO_FEED_PAGE_SIZE = 10;
const RECENT_RECEIPT_COUNT = 6;
const GIFT_AWARD_COUNT = 10;

function fail(context: string, error: { message: string } | null): never {
  throw new Error(`${context}: ${error?.message ?? "unknown error"}`);
}

function withSignedImages(supabase: SupabaseClient, kudos: KudoCardData[]): Promise<KudoCardData[]> {
  return signKudoImageUrls(supabase.storage.from(KUDO_IMAGE_BUCKET), kudos);
}

function filteredFeed(supabase: SupabaseClient, filters: KudoBoardFilters) {
  let query = supabase.from("kudo_feed").select(KUDO_FEED_COLUMNS);
  if (filters.hashtagId !== null) query = query.contains("hashtag_ids", [filters.hashtagId]);
  if (filters.departmentId !== null) query = query.eq("receiver_department_id", filters.departmentId);
  return query;
}

export async function fetchKudoFilterOptions(
  supabase: SupabaseClient,
): Promise<{ hashtags: KudoFilterOption[]; departments: KudoFilterOption[] }> {
  const [hashtags, departments] = await Promise.all([
    supabase.from("hashtags").select("id,label").order("sort_order"),
    supabase.from("departments").select("id,code").order("id"),
  ]);
  if (hashtags.error) fail("hashtags", hashtags.error);
  if (departments.error) fail("departments", departments.error);
  return {
    hashtags: hashtags.data.map((h) => ({ id: h.id as number, label: h.label as string })),
    departments: departments.data.map((d) => ({ id: d.id as number, label: d.code as string })),
  };
}

export async function fetchHighlightKudos(supabase: SupabaseClient, filters: KudoBoardFilters): Promise<KudoCardData[]> {
  const { data, error } = await filteredFeed(supabase, filters)
    .order("heart_count", { ascending: false })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(HIGHLIGHT_KUDO_COUNT);
  if (error) fail("highlight kudos", error);
  return withSignedImages(supabase, (data as unknown as KudoFeedRow[]).map(mapKudoFeedRow));
}

export async function fetchKudoFeedPage(
  supabase: SupabaseClient,
  filters: KudoBoardFilters,
  cursorValue: string | null,
): Promise<KudoFeedPage> {
  let query = filteredFeed(supabase, filters)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(KUDO_FEED_PAGE_SIZE + 1);
  const cursor = decodeKudoFeedCursor(cursorValue);
  if (cursor) {
    query = query.or(`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`);
  }
  const { data, error } = await query;
  if (error) fail("kudo feed", error);
  const rows = data as unknown as KudoFeedRow[];
  const pageRows = rows.slice(0, KUDO_FEED_PAGE_SIZE);
  const last = pageRows.at(-1);
  const nextCursor =
    rows.length > KUDO_FEED_PAGE_SIZE && last ? encodeKudoFeedCursor({ createdAt: last.created_at, id: last.id }) : null;
  return { items: await withSignedImages(supabase, pageRows.map(mapKudoFeedRow)), nextCursor };
}

export async function fetchSpotlight(supabase: SupabaseClient): Promise<SpotlightData> {
  const [total, recipients, recent] = await Promise.all([
    supabase.from("kudo_feed").select("id", { count: "exact", head: true }),
    supabase.from("spotlight_recipients").select("profile_id,full_name,kudo_count,last_received_at,latest_kudo_id").order("full_name"),
    supabase
      .from("kudo_feed")
      .select("id,receiver_name,created_at")
      .order("created_at", { ascending: false })
      .limit(RECENT_RECEIPT_COUNT),
  ]);
  if (total.error) fail("kudo total", total.error);
  if (recipients.error) fail("spotlight recipients", recipients.error);
  if (recent.error) fail("recent receipts", recent.error);
  return {
    totalKudos: total.count ?? 0,
    recipients: recipients.data.map((r) => ({
      profileId: r.profile_id as string,
      name: r.full_name as string,
      kudoCount: r.kudo_count as number,
      lastReceivedAt: r.last_received_at as string,
      latestKudoId: r.latest_kudo_id as string,
    })),
    recentReceipts: recent.data.map((r) => ({
      kudoId: r.id as string,
      receiverName: r.receiver_name as string,
      createdAt: r.created_at as string,
    })),
  };
}

export async function fetchMyKudoSummary(supabase: SupabaseClient): Promise<MyKudoSummary> {
  const { data, error } = await supabase.rpc("my_kudo_summary").maybeSingle<Record<string, number | boolean>>();
  if (error) fail("kudo summary", error);
  return {
    receivedCount: Number(data?.received_count ?? 0),
    sentCount: Number(data?.sent_count ?? 0),
    heartsReceived: Number(data?.hearts_received ?? 0),
    openedBoxCount: Number(data?.opened_box_count ?? 0),
    unopenedBoxCount: Number(data?.unopened_box_count ?? 0),
    isSpecialDay: Boolean(data?.is_special_day),
  };
}

export async function fetchRecentGiftAwards(supabase: SupabaseClient): Promise<GiftAward[]> {
  const { data, error } = await supabase
    .from("recent_gift_awards")
    .select("id,profile_id,full_name,avatar_url,description")
    .order("awarded_at", { ascending: false })
    .limit(GIFT_AWARD_COUNT);
  if (error) fail("gift awards", error);
  return data.map((g) => ({
    id: g.id as string,
    profileId: g.profile_id as string,
    name: g.full_name as string,
    avatarUrl: (g.avatar_url as string | null) ?? null,
    description: g.description as string,
  }));
}
