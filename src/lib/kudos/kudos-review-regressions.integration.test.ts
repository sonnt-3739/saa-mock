import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient, signedInClient } from "./test-support/local-supabase-test-clients";

const SEEDED_EMAIL = "squat-target@saa-mock.test";
let senders: { client: SupabaseClient; profileId: string }[];
let receiverId: string;
let viewer: SupabaseClient;
const createdKudos: string[] = [];

async function sendKudo(senderId: string, isAnonymous: boolean) {
  const { data, error } = await adminClient
    .from("kudos")
    .insert({ sender_id: senderId, receiver_id: receiverId, title: "T", content: "c", is_anonymous: isAnonymous })
    .select("id")
    .single();
  if (error) throw error;
  createdKudos.push(data.id as string);
  return data.id as string;
}

beforeAll(async () => {
  senders = await Promise.all(["kudos-rr-a@saa-mock.test", "kudos-rr-b@saa-mock.test"].map((e) => signedInClient(e)));
  const receiver = await signedInClient("kudos-rr-receiver@saa-mock.test");
  receiverId = receiver.profileId;
  viewer = (await signedInClient("kudos-rr-viewer@saa-mock.test")).client;
  await adminClient.from("kudos").delete().eq("receiver_id", receiverId);
});

afterAll(async () => {
  if (createdKudos.length) await adminClient.from("kudos").delete().in("id", createdKudos);
  await adminClient.from("profiles").delete().eq("email", SEEDED_EMAIL);
  const { data } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
  const squatter = data?.users.find((u) => u.email === SEEDED_EMAIL);
  if (squatter) await adminClient.auth.admin.deleteUser(squatter.id);
});

describe("review regressions", () => {
  it("does not let the receiver's sender count reveal who sent an anonymous kudo", async () => {
    const [a] = senders;
    await sendKudo(a.profileId, false);
    const anonymousId = await sendKudo(a.profileId, true);
    const { data } = await viewer
      .from("kudo_feed")
      .select("receiver_distinct_sender_count")
      .eq("id", anonymousId)
      .single();
    expect(data?.receiver_distinct_sender_count).toBe(2);
  });

  it("links a new user to its profile and leaves an unconfirmed signup unlinked", async () => {
    const linked = await adminClient.from("profiles").select("user_id").eq("id", senders[0].profileId).single();
    expect(linked.data?.user_id).toMatch(/^[0-9a-f-]{36}$/);

    await adminClient.from("profiles").insert({ email: SEEDED_EMAIL, full_name: "Seeded Sunner" });
    const created = await adminClient.auth.admin.createUser({
      email: SEEDED_EMAIL,
      password: randomBytes(18).toString("base64url") + "aA1!",
      email_confirm: false,
    });
    expect(created.error).toBeNull();
    const before = await adminClient.from("profiles").select("user_id").eq("email", SEEDED_EMAIL).single();
    expect(before.data?.user_id).toBeNull();

    await adminClient.auth.admin.updateUserById(created.data.user!.id, { email_confirm: true });
    const after = await adminClient.from("profiles").select("user_id").eq("email", SEEDED_EMAIL).single();
    expect(after.data?.user_id).toBe(created.data.user!.id);
  });
});
