import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, anonClient, signedInClient } from "./test-support/local-supabase-test-clients";

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const DOC = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Cảm ơn" }] }] };

let writer: { client: SupabaseClient; profileId: string; userId: string };
let other: { client: SupabaseClient; profileId: string; userId: string };
let spammer: { client: SupabaseClient; profileId: string; userId: string } | undefined;
let receiverId: string;
const createdTags: string[] = [];
const uploaded: string[] = [];

async function user(email: string) {
  const session = await signedInClient(email);
  const { data } = await session.client.auth.getUser();
  return { ...session, userId: data.user!.id };
}

function args(over: Record<string, unknown> = {}) {
  return {
    p_receiver_id: receiverId,
    p_title: "Danh hiệu",
    p_content: "Cảm ơn",
    p_content_json: DOC,
    p_hashtag_labels: ["Wasshoi"],
    p_image_paths: [],
    p_is_anonymous: false,
    p_anonymous_name: null,
    ...over,
  };
}

const newPath = () => `${crypto.randomUUID()}.png`;

async function upload(client: SupabaseClient, path: string) {
  uploaded.push(path);
  return client.storage.from("kudo-images").upload(path, PNG, { contentType: "image/png" });
}

async function kudoCount() {
  const { count } = await adminClient.from("kudos").select("id", { count: "exact", head: true }).eq("sender_id", writer.profileId);
  return count ?? 0;
}

beforeAll(async () => {
  writer = await user("kudos-rpc-writer@saa-mock.test");
  other = await user("kudos-rpc-other@saa-mock.test");
  receiverId = other.profileId;
});

afterAll(async () => {
  const people = [writer, other, spammer].filter((u) => u !== undefined);
  await adminClient.from("kudos").delete().in("sender_id", people.map((u) => u.profileId));
  if (createdTags.length) await adminClient.from("hashtags").delete().in("label", createdTags);
  if (uploaded.length) await adminClient.storage.from("kudo-images").remove(uploaded);
});

describe("create_kudo", () => {
  it("is not callable without a session", async () => {
    const { error } = await anonClient().rpc("create_kudo", args());
    expect(error).not.toBeNull();
  });

  it("creates a kudo, reuses existing hashtags case-insensitively and creates new ones", async () => {
    const fresh = `Rpc Tag ${Date.now().toString(36)}`;
    createdTags.push(fresh);
    const path = newPath();
    expect((await upload(writer.client, path)).error).toBeNull();

    const { data: id, error } = await writer.client.rpc(
      "create_kudo",
      args({ p_hashtag_labels: ["#wasshoi", "WASSHOI", ` ${fresh} `], p_image_paths: [path] }),
    );
    expect(error).toBeNull();
    const { data: tags } = await adminClient.from("hashtags").select("label").ilike("label", "wasshoi");
    expect(tags).toHaveLength(1);
    const { data: row } = await other.client.from("kudo_feed").select("hashtags,images,content_json").eq("id", id).single();
    expect(row?.hashtags.map((h: { label: string }) => h.label)).toEqual(["Wasshoi", fresh]);
    expect(row?.images).toEqual([path]);
    expect(row?.content_json).toEqual(DOC);
  });

  it.each([
    ["a kudo to yourself", () => args({ p_receiver_id: writer.profileId })],
    ["an unknown receiver", () => args({ p_receiver_id: crypto.randomUUID() })],
    ["no hashtag", () => args({ p_hashtag_labels: [] })],
    ["six hashtags", () => args({ p_hashtag_labels: ["aa", "bb", "cc", "dd", "ee", "ff"] })],
    ["an invalid hashtag", () => args({ p_hashtag_labels: ["<script>"] })],
    ["anonymous without nickname", () => args({ p_is_anonymous: true, p_anonymous_name: "  " })],
    ["a nickname over 50 chars", () => args({ p_is_anonymous: true, p_anonymous_name: "x".repeat(51) })],
    ["a title over 100 chars", () => args({ p_title: "x".repeat(101) })],
    ["content over 1000 chars", () => args({ p_content: "x".repeat(1001) })],
    ["content_json that is not a doc", () => args({ p_content_json: { type: "paragraph" } })],
    ["more than 5 images", () => args({ p_image_paths: Array.from({ length: 6 }, () => newPath()) })],
  ])("rejects %s and stores nothing", async (_name, build) => {
    const before = await kudoCount();
    const { error } = await writer.client.rpc("create_kudo", build());
    expect(error).not.toBeNull();
    expect(await kudoCount()).toBe(before);
  });

  it("rejects image paths in another user's folder, missing objects and reused images", async () => {
    const foreign = newPath();
    expect((await upload(other.client, foreign)).error).toBeNull();
    const missing = newPath();
    const reused = newPath();
    expect((await upload(writer.client, reused)).error).toBeNull();
    expect((await writer.client.rpc("create_kudo", args({ p_image_paths: [reused] }))).error).toBeNull();

    const before = await kudoCount();
    for (const path of [foreign, missing, reused]) {
      const { error } = await writer.client.rpc("create_kudo", args({ p_image_paths: [path] }));
      expect(error, path).not.toBeNull();
    }
    expect(await kudoCount()).toBe(before);
  });

  it("hides the anonymous sender from other viewers but shows the nickname", async () => {
    const { data: id } = await writer.client.rpc("create_kudo", args({ p_is_anonymous: true, p_anonymous_name: " Doraemon " }));
    const { data } = await other.client.from("kudo_feed").select("sender_id,sender_name").eq("id", id).single();
    expect(data).toEqual({ sender_id: null, sender_name: "Doraemon" });
  });
});

describe("kudo-images storage", () => {
  it("rejects uploads without a session and paths that are not <uuid>.<ext> at the root", async () => {
    expect((await upload(anonClient(), newPath())).error).not.toBeNull();
    expect((await upload(writer.client, `${writer.userId}/${crypto.randomUUID()}.png`)).error).not.toBeNull();
    expect((await upload(writer.client, "avatar.png")).error).not.toBeNull();
  });

  it("keeps a draft image private to its uploader until it is attached to a kudo", async () => {
    const path = newPath();
    expect((await upload(writer.client, path)).error).toBeNull();
    expect((await other.client.storage.from("kudo-images").download(path)).error).not.toBeNull();
    const listed = (await other.client.storage.from("kudo-images").list("", { limit: 1000 })).data ?? [];
    expect(listed.map((f) => f.name)).not.toContain(path);
    expect((await writer.client.storage.from("kudo-images").download(path)).error).toBeNull();
    expect((await writer.client.rpc("create_kudo", args({ p_image_paths: [path] }))).error).toBeNull();
    expect((await other.client.storage.from("kudo-images").download(path)).error).toBeNull();
  });

  it("lets the uploader delete an unattached image but not an attached or foreign one", async () => {
    const draft = newPath();
    const attached = newPath();
    await upload(writer.client, draft);
    await upload(writer.client, attached);
    await writer.client.rpc("create_kudo", args({ p_image_paths: [attached] }));
    const exists = async (name: string) => (await adminClient.storage.from("kudo-images").download(name)).error === null;

    await other.client.storage.from("kudo-images").remove([draft]);
    expect(await exists(draft)).toBe(true);
    await writer.client.storage.from("kudo-images").remove([attached]);
    expect(await exists(attached)).toBe(true);
    await writer.client.storage.from("kudo-images").remove([draft]);
    expect(await exists(draft)).toBe(false);
  });

  it("caps unattached draft uploads at 20 per user", async () => {
    spammer = await user("kudos-rpc-spammer@saa-mock.test");
    for (let i = 0; i < 20; i++) expect((await upload(spammer.client, newPath())).error).toBeNull();
    expect((await upload(spammer.client, newPath())).error).not.toBeNull();
  });
});

describe("create_kudo abuse limits", () => {
  it("rejects content_json over 64 KB", async () => {
    const big = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x".repeat(70_000) }] }] };
    expect((await writer.client.rpc("create_kudo", args({ p_content_json: big }))).error).not.toBeNull();
  });

  it("lets a user create at most 10 new hashtags per day", async () => {
    const sender = spammer ?? (spammer = await user("kudos-rpc-spammer@saa-mock.test"));
    const stamp = Date.now().toString(36);
    const labels = Array.from({ length: 11 }, (_, i) => `Spam ${stamp} ${i}`);
    createdTags.push(...labels);
    for (let i = 0; i < 10; i += 5) {
      const { error } = await sender.client.rpc("create_kudo", args({ p_hashtag_labels: labels.slice(i, i + 5) }));
      expect(error).toBeNull();
    }
    expect((await sender.client.rpc("create_kudo", args({ p_hashtag_labels: [labels[10]] }))).error).not.toBeNull();
    expect((await sender.client.rpc("create_kudo", args({ p_hashtag_labels: ["Wasshoi"] }))).error).toBeNull();
  });

  it("creates one hashtag when two kudos introduce the same new label at once", async () => {
    const label = `Race ${Date.now().toString(36)}`;
    createdTags.push(label);
    const results = await Promise.all(
      [writer, other].map((u) =>
        u.client.rpc("create_kudo", args({ p_receiver_id: u === writer ? other.profileId : writer.profileId, p_hashtag_labels: [label] })),
      ),
    );
    expect(results.map((r) => r.error)).toEqual([null, null]);
    expect((await adminClient.from("hashtags").select("id").eq("label", label)).data).toHaveLength(1);
  });

  it("limits a sender to 30 kudos per hour", async () => {
    const sender = spammer ?? (spammer = await user("kudos-rpc-spammer@saa-mock.test"));
    const { count } = await adminClient.from("kudos").select("id", { count: "exact", head: true }).eq("sender_id", sender.profileId);
    for (let i = count ?? 0; i < 30; i++) {
      expect((await sender.client.rpc("create_kudo", args({ p_hashtag_labels: ["Wasshoi"] }))).error).toBeNull();
    }
    expect((await sender.client.rpc("create_kudo", args({ p_hashtag_labels: ["Wasshoi"] }))).error).not.toBeNull();
  });
});

describe("search_sunners", () => {
  it("matches without diacritics and never returns the caller", async () => {
    const { data, error } = await writer.client.rpc("search_sunners", { p_query: "chuc" });
    expect(error).toBeNull();
    expect(data.map((r: { full_name: string }) => r.full_name)).toContain("Nguyễn Bá Chức");
    const self = await writer.client.rpc("search_sunners", { p_query: "kudos-rpc" });
    expect(self.data?.some((r: { id: string }) => r.id === writer.profileId)).toBe(false);
  });

  it("treats LIKE wildcards literally, caps the limit and needs a session", async () => {
    expect((await writer.client.rpc("search_sunners", { p_query: "%" })).data).toEqual([]);
    expect((await writer.client.rpc("search_sunners", { p_query: "" })).data).toEqual([]);
    expect((await writer.client.rpc("search_sunners", { p_query: "n", p_limit: 500 })).data.length).toBeLessThanOrEqual(20);
    expect((await anonClient().rpc("search_sunners", { p_query: "n" })).error).not.toBeNull();
  });
});
