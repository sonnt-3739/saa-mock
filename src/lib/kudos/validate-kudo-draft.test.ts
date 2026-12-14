import { describe, expect, it } from "vitest";
import { plainTextToKudoContent } from "./kudo-rich-content";
import { normalizeHashtagLabel, validateKudoDraft, type KudoDraft } from "./validate-kudo-draft";

const RECEIVER = "7f1d2c3b-4a5e-4f60-8a7b-9c0d1e2f3a4b";
const OWNER = "11111111-2222-4333-8444-555555555555";
const IMG = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee.png";

const draft = (over: Partial<KudoDraft> = {}): KudoDraft => ({
  receiverId: RECEIVER,
  title: "Người truyền lửa",
  content: plainTextToKudoContent("Cảm ơn bạn"),
  hashtagLabels: ["BE OPTIMISTIC"],
  imagePaths: [],
  isAnonymous: false,
  anonymousName: "",
  ...over,
});

const invalid = (over: Partial<KudoDraft>) => {
  const result = validateKudoDraft(draft(over));
  return result.ok ? [] : result.invalid;
};

describe("normalizeHashtagLabel", () => {
  it("strips #, trims and collapses spaces", () => {
    expect(normalizeHashtagLabel("  ##be   a team ")).toBe("be a team");
  });
  it.each(["a", "#a", "x".repeat(31), "<script>", "a;b", "tag!", "   "])("rejects %j", (raw) => {
    expect(normalizeHashtagLabel(raw)).toBeNull();
  });
  it("accepts Vietnamese letters, digits, - and _", () => {
    expect(normalizeHashtagLabel("Tận tâm_2025-x")).toBe("Tận tâm_2025-x");
  });
});

describe("validateKudoDraft", () => {
  it("accepts a complete draft and trims the values", () => {
    const result = validateKudoDraft(draft({ title: "  T  ", hashtagLabels: ["#a1", "A1", "b2"] }));
    expect(result).toMatchObject({ ok: true, value: { title: "T", plainText: "Cảm ơn bạn", hashtagLabels: ["a1", "b2"], anonymousName: null } });
  });

  it("reports every missing required field of an empty draft", () => {
    expect(
      invalid({ receiverId: null, title: " ", content: plainTextToKudoContent("  "), hashtagLabels: [] }),
    ).toEqual(["recipient", "title", "message", "hashtags"]);
  });

  it("rejects a receiver id that is not a uuid", () => {
    expect(invalid({ receiverId: "1 or 1=1" })).toEqual(["recipient"]);
  });

  it("enforces the title limit of 100", () => {
    expect(invalid({ title: "x".repeat(100) })).toEqual([]);
    expect(invalid({ title: "x".repeat(101) })).toEqual(["title"]);
  });

  it("enforces the message limit of 1000 characters", () => {
    expect(invalid({ content: plainTextToKudoContent("x".repeat(1000)) })).toEqual([]);
    expect(invalid({ content: plainTextToKudoContent("x".repeat(1001)) })).toEqual(["message"]);
  });

  it("rejects message content that is not a doc", () => {
    expect(invalid({ content: "<p>hi</p>" })).toEqual(["message"]);
  });

  it("allows 5 hashtags but not 6, and rejects a bad label", () => {
    const five = ["aa", "bb", "cc", "dd", "ee"];
    expect(invalid({ hashtagLabels: five })).toEqual([]);
    expect(invalid({ hashtagLabels: [...five, "ff"] })).toEqual(["hashtags"]);
    expect(invalid({ hashtagLabels: ["ok", "<b>"] })).toEqual(["hashtags"]);
  });

  it("requires a nickname of at most 50 chars only when anonymous", () => {
    expect(invalid({ isAnonymous: true, anonymousName: "  " })).toEqual(["nickname"]);
    expect(invalid({ isAnonymous: true, anonymousName: "x".repeat(51) })).toEqual(["nickname"]);
    const ok = validateKudoDraft(draft({ isAnonymous: true, anonymousName: " Doraemon " }));
    expect(ok).toMatchObject({ ok: true, value: { anonymousName: "Doraemon" } });
    expect(validateKudoDraft(draft({ anonymousName: "ignored" }))).toMatchObject({ ok: true, value: { anonymousName: null } });
  });

  it("accepts up to 5 image paths of the form <uuid>.<ext>", () => {
    expect(invalid({ imagePaths: [IMG] })).toEqual([]);
    const five = Array.from({ length: 5 }, (_, i) => `aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeee${i}.jpg`);
    expect(invalid({ imagePaths: five })).toEqual([]);
    expect(invalid({ imagePaths: [...five, IMG] })).toEqual(["images"]);
  });

  it.each([
    ["a user folder that would reveal the uploader", `${OWNER}/${IMG}`],
    ["path traversal", `../${IMG}`],
    ["a short id", "aaaaaaaa.png"],
    ["an absolute URL", "https://evil.example/x.png"],
    ["a non-image extension", IMG.replace(".png", ".svg")],
  ])("rejects an image path with %s", (_name, path) => {
    expect(invalid({ imagePaths: [path] })).toEqual(["images"]);
  });

  it("rejects duplicate image paths", () => {
    expect(invalid({ imagePaths: [IMG, IMG] })).toEqual(["images"]);
  });

  it("rejects oversized hashtag and image arrays before inspecting them", () => {
    const labels = Array.from({ length: 100_000 }, (_, i) => `tag${i}`);
    const started = performance.now();
    expect(invalid({ hashtagLabels: labels })).toEqual(["hashtags"]);
    expect(performance.now() - started).toBeLessThan(200);
    expect(invalid({ imagePaths: Array.from({ length: 6 }, () => IMG) })).toEqual(["images"]);
  });

  it.each([null, undefined, "draft", 42, []])("treats a non-object draft %j as fully invalid without throwing", (value) => {
    const result = validateKudoDraft(value as unknown as KudoDraft);
    expect(result).toEqual({ ok: false, invalid: ["recipient", "title", "message", "hashtags", "images"] });
  });
});
