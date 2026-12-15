import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, anonClient, signedInClient } from "./test-support/local-supabase-test-clients";

const SENDER_EMAIL = "kudos-int-sender@saa-mock.test";
const RECEIVER_EMAIL = "kudos-int-receiver@saa-mock.test";
const VIEWER_EMAIL = "kudos-int-viewer@saa-mock.test";

let sender: { client: SupabaseClient; profileId: string };
let receiver: { client: SupabaseClient; profileId: string };
let viewer: { client: SupabaseClient; profileId: string };
let anonymousKudoId: string;
let publicKudoId: string;
let insertedSpecialDay = false;

function todayInVietnam(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

async function insertKudo(isAnonymous: boolean, anonymousName: string | null): Promise<string> {
  const { data, error } = await adminClient
    .from("kudos")
    .insert({
      sender_id: sender.profileId,
      receiver_id: receiver.profileId,
      title: "INTEGRATION",
      content: "integration test kudo",
      is_anonymous: isAnonymous,
      anonymous_name: anonymousName,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

async function heartsReceived(client: SupabaseClient): Promise<number> {
  const { data, error } = await client.rpc("my_kudo_summary").single<{ hearts_received: number }>();
  if (error) throw error;
  return data.hearts_received;
}

beforeAll(async () => {
  [sender, receiver, viewer] = await Promise.all([
    signedInClient(SENDER_EMAIL),
    signedInClient(RECEIVER_EMAIL),
    signedInClient(VIEWER_EMAIL),
  ]);
  await adminClient.from("kudos").delete().in("sender_id", [sender.profileId]);
  anonymousKudoId = await insertKudo(true, "Một người bạn");
  publicKudoId = await insertKudo(false, null);
});

afterAll(async () => {
  if (insertedSpecialDay) await adminClient.from("special_days").delete().eq("day", todayInVietnam());
  await adminClient.from("kudos").delete().in("id", [anonymousKudoId, publicKudoId]);
});

describe("kudos database access rules", () => {
  it("links a new auth user to a profile by email", () => {
    expect(sender.profileId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("gives the anon role nothing", async () => {
    const anon = anonClient();
    const feed = await anon.from("kudo_feed").select("id").limit(1);
    const kudos = await anon.from("kudos").select("id").limit(1);
    expect(feed.error?.code).toBe("42501");
    expect(kudos.error?.code).toBe("42501");
    for (const view of ["profile_kudo_stats", "spotlight_recipients", "recent_gift_awards", "profiles", "secret_boxes"]) {
      const { error } = await anon.from(view).select("*").limit(1);
      expect(error?.code, view).toBe("42501");
    }
    for (const fn of ["my_kudo_summary", "current_profile_id"]) {
      const { error } = await anon.rpc(fn);
      expect(error, fn).not.toBeNull();
    }
    const rpc = await anon.rpc("set_heart", { p_kudo_id: publicKudoId, p_liked: true });
    expect(rpc.error?.code).toBe("42501");
  });

  it("blocks direct reads of kudos and direct writes of hearts", async () => {
    const read = await viewer.client.from("kudos").select("sender_id").eq("id", anonymousKudoId);
    expect(read.error?.code).toBe("42501");
    const write = await viewer.client.from("kudo_hearts").insert({ kudo_id: publicKudoId, profile_id: viewer.profileId, weight: 2 });
    expect(write.error?.code).toBe("42501");
  });

  it("does not expose profile emails to signed-in users", async () => {
    const { error } = await viewer.client.from("profiles").select("email").limit(1);
    expect(error?.code).toBe("42501");
  });

  it("hides the sender of an anonymous kudo from everyone but the sender", async () => {
    const { data, error } = await viewer.client.from("kudo_feed").select("*").eq("id", anonymousKudoId).single();
    expect(error).toBeNull();
    expect(data.sender_id).toBeNull();
    expect(data.sender_avatar_url).toBeNull();
    expect(data.sender_department).toBeNull();
    expect(data.sender_received_count).toBeNull();
    expect(data.sender_name).toBe("Một người bạn");
    expect(JSON.stringify(data)).not.toContain(sender.profileId);

    const own = await sender.client.from("kudo_feed").select("sender_id, is_sent_by_me").eq("id", anonymousKudoId).single();
    expect(own.data).toEqual({ sender_id: sender.profileId, is_sent_by_me: true });
  });

  const setHeart = (client: SupabaseClient, kudoId: string, liked: boolean) =>
    client.rpc("set_heart", { p_kudo_id: kudoId, p_liked: liked }).single();

  it("sets a heart idempotently and reports the new count", async () => {
    expect((await setHeart(viewer.client, publicKudoId, true)).data).toEqual({ liked: true, heart_count: 1 });
    expect((await setHeart(viewer.client, publicKudoId, true)).data).toEqual({ liked: true, heart_count: 1 });
    const feed = await viewer.client.from("kudo_feed").select("liked_by_me, heart_count").eq("id", publicKudoId).single();
    expect(feed.data).toEqual({ liked_by_me: true, heart_count: 1 });
    expect((await setHeart(viewer.client, publicKudoId, false)).data).toEqual({ liked: false, heart_count: 0 });
    expect((await setHeart(viewer.client, publicKudoId, false)).data).toEqual({ liked: false, heart_count: 0 });
  });

  it("keeps the first heart's weight when the same heart is set again on a special day", async () => {
    const before = await heartsReceived(receiver.client);
    await setHeart(viewer.client, publicKudoId, true);
    const { error } = await adminClient.from("special_days").insert({ day: todayInVietnam() });
    expect(error, "today is already a special day; this test would delete it").toBeNull();
    insertedSpecialDay = true;
    await setHeart(viewer.client, publicKudoId, true);
    expect(await heartsReceived(receiver.client)).toBe(before + 1);
    await adminClient.from("special_days").delete().eq("day", todayInVietnam());
    insertedSpecialDay = false;
    await setHeart(viewer.client, publicKudoId, false);
    expect(await heartsReceived(receiver.client)).toBe(before);
  });

  it("refuses a heart from the sender of the kudo, even an anonymous one", async () => {
    for (const id of [publicKudoId, anonymousKudoId]) {
      for (const liked of [true, false]) {
        const { error } = await setHeart(sender.client, id, liked);
        expect(error?.code).toBe("42501");
      }
    }
  });

  it("rejects an unknown kudo id and a missing desired state", async () => {
    const unknown = await setHeart(viewer.client, "00000000-0000-0000-0000-000000000000", true);
    expect(unknown.error?.code).toBe("P0002");
    const missing = await viewer.client.rpc("set_heart", { p_kudo_id: publicKudoId, p_liked: null });
    expect(missing.error?.code).toBe("22004");
  });

  it("no longer exposes the old toggle_heart RPC", async () => {
    const { error } = await viewer.client.rpc("toggle_heart", { p_kudo_id: publicKudoId });
    expect(error?.code).toBe("PGRST202");
  });

  it("credits the receiver 2 hearts on a special day and takes back exactly 2", async () => {
    const before = await heartsReceived(receiver.client);
    const { error } = await adminClient.from("special_days").insert({ day: todayInVietnam() });
    expect(error, "today is already a special day; this test would delete it").toBeNull();
    insertedSpecialDay = true;

    await setHeart(viewer.client, publicKudoId, true);
    expect(await heartsReceived(receiver.client)).toBe(before + 2);

    await adminClient.from("special_days").delete().eq("day", todayInVietnam());
    insertedSpecialDay = false;
    await setHeart(viewer.client, publicKudoId, false);
    expect(await heartsReceived(receiver.client)).toBe(before);
  });

  it("counts the caller's own sent kudos only in their own summary", async () => {
    const { data } = await sender.client.rpc("my_kudo_summary").single<{ sent_count: number }>();
    expect(data?.sent_count).toBe(2);
    const { error } = await viewer.client.from("profile_kudo_stats").select("sent_count").limit(1);
    expect(error).not.toBeNull();
  });

  it("enforces at most 5 hashtags per kudo", async () => {
    const { data: tags } = await adminClient.from("hashtags").select("id").order("sort_order").limit(6);
    const rows = (tags ?? []).map((t, i) => ({ kudo_id: publicKudoId, hashtag_id: t.id, position: i }));
    const first5 = await adminClient.from("kudo_hashtags").insert(rows.slice(0, 5));
    expect(first5.error).toBeNull();
    const sixth = await adminClient.from("kudo_hashtags").insert(rows[5]);
    expect(sixth.error?.code).toBe("23514");
  });
});
