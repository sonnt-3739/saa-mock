import { describe, expect, it } from "vitest";
import { mapKudoFeedRow, type KudoFeedRow } from "./map-kudo-feed-row";

const row: KudoFeedRow = {
  id: "k1", title: "IDOL GIỚI TRẺ", content: "c", created_at: "2025-10-30T03:00:00Z", is_anonymous: false,
  is_sent_by_me: false, sender_id: "s1", sender_name: "Sender", sender_avatar_url: "/a.png", sender_department: "CEVC1",
  sender_received_count: 20, sender_distinct_sender_count: 5, receiver_id: "r1", receiver_name: "Receiver",
  receiver_avatar_url: null, receiver_department: "CEVC2", receiver_received_count: 9, receiver_distinct_sender_count: 21,
  hashtags: [{ id: 1, label: "Toàn diện" }], images: ["/p.png"], heart_count: 3, liked_by_me: true, content_json: null,
};

describe("mapKudoFeedRow", () => {
  it("derives hero titles and stars for both people", () => {
    const card = mapKudoFeedRow(row);
    expect(card.sender).toMatchObject({ heroTitle: "rising", stars: 2, department: "CEVC1" });
    expect(card.receiver).toMatchObject({ heroTitle: "legend", stars: 0 });
    expect(card).toMatchObject({ heartCount: 3, likedByMe: true, images: ["/p.png"] });
  });

  it("shows no title or stars for a hidden anonymous sender", () => {
    const card = mapKudoFeedRow({
      ...row, is_anonymous: true, sender_id: null, sender_name: null, sender_avatar_url: null,
      sender_department: null, sender_received_count: null, sender_distinct_sender_count: null,
    });
    expect(card.sender).toEqual({ id: null, name: null, avatarUrl: null, department: null, heroTitle: null, stars: 0 });
  });

  it("tolerates null hashtag and image lists", () => {
    const card = mapKudoFeedRow({ ...row, hashtags: null as never, images: null as never });
    expect(card.hashtags).toEqual([]);
    expect(card.images).toEqual([]);
  });

  it("sanitizes content_json and drops unsafe links", () => {
    const content_json = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] }],
    };
    expect(mapKudoFeedRow({ ...row, content_json }).contentJson).toEqual({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "x" }] }],
    });
  });

  it("has no rich content for legacy rows", () => {
    expect(mapKudoFeedRow(row).contentJson).toBeNull();
    expect(mapKudoFeedRow({ ...row, content_json: "<b>x</b>" }).contentJson).toBeNull();
  });
});
