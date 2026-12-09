import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  fetchHighlightKudos,
  fetchKudoFeedPage,
  fetchKudoFilterOptions,
  fetchMyKudoSummary,
  fetchRecentGiftAwards,
  fetchSpotlight,
  KUDO_FEED_PAGE_SIZE,
} from "./fetch-kudo-board-data";
import { adminClient, signedInClient } from "./test-support/local-supabase-test-clients";

const NO_FILTERS = { hashtagId: null, departmentId: null };
let viewer: SupabaseClient;
let totalKudos: number;

const tiedKudoIds: string[] = [];

beforeAll(async () => {
  viewer = (await signedInClient("kudos-int-reader@saa-mock.test")).client;
  const { data: people } = await adminClient.from("profiles").select("id").limit(2);
  const [a, b] = people!.map((p) => p.id as string);
  const tied = Array.from({ length: 12 }, () => ({
    sender_id: a, receiver_id: b, title: "TIE", content: "same microsecond", created_at: "2030-01-01T00:00:00.123456Z",
  }));
  const { data, error } = await adminClient.from("kudos").insert(tied).select("id");
  if (error) throw error;
  tiedKudoIds.push(...data.map((k) => k.id as string));
  const { count } = await adminClient.from("kudos").select("id", { count: "exact", head: true });
  totalKudos = count ?? 0;
});

afterAll(async () => {
  if (tiedKudoIds.length) await adminClient.from("kudos").delete().in("id", tiedKudoIds);
});

async function readAllPages(filters: { hashtagId: number | null; departmentId: number | null }) {
  const ids: string[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 50; page += 1) {
    const result = await fetchKudoFeedPage(viewer, filters, cursor);
    expect(result.items.length).toBeLessThanOrEqual(KUDO_FEED_PAGE_SIZE);
    ids.push(...result.items.map((k) => k.id));
    if (!result.nextCursor) return ids;
    cursor = result.nextCursor;
  }
  throw new Error("feed never ended");
}

describe("kudo board data", () => {
  it("pages through every kudo exactly once, including 12 sharing one microsecond timestamp", async () => {
    const ids = await readAllPages(NO_FILTERS);
    expect(ids.length).toBe(totalKudos);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, 12).sort()).toEqual([...tiedKudoIds].sort());
  });

  it("filters the feed and the highlights by hashtag and by receiver department", async () => {
    const { hashtags, departments } = await fetchKudoFilterOptions(viewer);
    expect(hashtags).toHaveLength(13);
    expect(departments).toHaveLength(50);

    const hashtagId = hashtags[0].id;
    const byTag = await fetchKudoFeedPage(viewer, { hashtagId, departmentId: null }, null);
    expect(byTag.items.length).toBeGreaterThan(0);
    for (const k of byTag.items) expect(k.hashtags.map((h) => h.id)).toContain(hashtagId);

    const cevc1 = departments.find((d) => d.label === "CEVC1")!;
    const highlights = await fetchHighlightKudos(viewer, { hashtagId: null, departmentId: cevc1.id });
    expect(highlights.length).toBeGreaterThan(0);
    for (const k of highlights) expect(k.receiver.department).toBe("CEVC1");
  });

  it("returns at most 5 highlights ordered by heart count", async () => {
    const highlights = await fetchHighlightKudos(viewer, NO_FILTERS);
    expect(highlights).toHaveLength(5);
    const counts = highlights.map((k) => k.heartCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("returns an empty page for a filter with no matches", async () => {
    const { departments } = await fetchKudoFilterOptions(viewer);
    const empty = departments.find((d) => d.label === "PAO - PAO")!;
    const page = await fetchKudoFeedPage(viewer, { hashtagId: null, departmentId: empty.id }, null);
    expect(page).toEqual({ items: [], nextCursor: null });
  });

  it("ignores a tampered cursor and starts from the first page", async () => {
    const first = await fetchKudoFeedPage(viewer, NO_FILTERS, null);
    const tampered = await fetchKudoFeedPage(viewer, NO_FILTERS, "eyJjcmVhdGVkQXQiOiIxIiwiaWQiOiIpIn0");
    expect(tampered.items.map((k) => k.id)).toEqual(first.items.map((k) => k.id));
  });

  it("reads the spotlight, the gift list and the caller's summary", async () => {
    const spotlight = await fetchSpotlight(viewer);
    expect(spotlight.totalKudos).toBe(totalKudos);
    expect(spotlight.recipients.length).toBeGreaterThan(0);
    for (const r of spotlight.recipients) expect(r.latestKudoId).toMatch(/^[0-9a-f-]{36}$/);
    expect(spotlight.recentReceipts.length).toBeLessThanOrEqual(6);
    expect((await fetchRecentGiftAwards(viewer)).length).toBeLessThanOrEqual(10);
    expect(await fetchMyKudoSummary(viewer)).toMatchObject({ receivedCount: 0, sentCount: 0 });
  });
});
