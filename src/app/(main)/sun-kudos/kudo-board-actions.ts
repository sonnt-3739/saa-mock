"use server";

import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";
import { fetchKudoFeedPage } from "@/lib/kudos/fetch-kudo-board-data";
import type { KudoBoardFilters } from "@/lib/kudos/kudo-board-filters";
import type { KudoFeedPage } from "@/lib/kudos/kudo-board-types";
import { decodeKudoFeedCursor } from "@/lib/kudos/kudo-feed-cursor";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SetKudoHeartResult = { ok: true; liked: boolean; heartCount: number } | { ok: false };

function toFilterId(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value > 0 && value < 100_000 ? value : null;
}

export async function setKudoHeart(kudoId: string, liked: boolean): Promise<SetKudoHeartResult> {
  if (typeof kudoId !== "string" || !UUID.test(kudoId) || typeof liked !== "boolean") return { ok: false };
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .rpc("set_heart", { p_kudo_id: kudoId, p_liked: liked })
    .single<{ liked: boolean; heart_count: number }>();
  if (error || !data) return { ok: false };
  return { ok: true, liked: data.liked, heartCount: data.heart_count };
}

export async function loadMoreKudos(filters: KudoBoardFilters, cursor: string): Promise<KudoFeedPage> {
  if (typeof cursor !== "string" || !decodeKudoFeedCursor(cursor)) return { items: [], nextCursor: null };
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { items: [], nextCursor: null };
  const safeFilters = { hashtagId: toFilterId(filters?.hashtagId), departmentId: toFilterId(filters?.departmentId) };
  return fetchKudoFeedPage(supabase, safeFilters, cursor);
}
