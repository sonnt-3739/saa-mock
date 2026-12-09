import { describe, expect, it } from "vitest";
import { decodeKudoFeedCursor, encodeKudoFeedCursor } from "./kudo-feed-cursor";

const cursor = { createdAt: "2025-10-30T03:00:00.000Z", id: "3f1c2a8e-7b9d-4c1e-8a2b-1234567890ab" };

describe("kudo feed cursor", () => {
  it("round-trips", () => {
    expect(decodeKudoFeedCursor(encodeKudoFeedCursor(cursor))).toEqual(cursor);
  });

  it("is URL safe", () => {
    expect(encodeKudoFeedCursor(cursor)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it.each([null, undefined, "", "garbage", "eyJ4IjoxfQ"])("rejects %j", (value) => {
    expect(decodeKudoFeedCursor(value)).toBeNull();
  });

  it("rejects a cursor whose id is not a uuid or whose date is invalid", () => {
    const badId = Buffer.from(JSON.stringify({ createdAt: cursor.createdAt, id: "1,id.gt.0" })).toString("base64url");
    const badDate = Buffer.from(JSON.stringify({ createdAt: "yesterday", id: cursor.id })).toString("base64url");
    expect(decodeKudoFeedCursor(badId)).toBeNull();
    expect(decodeKudoFeedCursor(badDate)).toBeNull();
  });
});
