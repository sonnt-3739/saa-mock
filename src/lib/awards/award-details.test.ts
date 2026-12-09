import { describe, expect, it } from "vitest";
import { getAwardsPageMessages } from "@/lib/i18n/awards-page-messages";
import { AWARD_CATEGORIES } from "./award-categories";
import { AWARD_DETAILS } from "./award-details";

describe("AWARD_DETAILS", () => {
  it("covers every award category in the same order", () => {
    expect(AWARD_DETAILS.map((detail) => detail.slug)).toEqual(AWARD_CATEGORIES.map((award) => award.slug));
  });

  it("has VI and EN content with the same shape", () => {
    for (const detail of AWARD_DETAILS) {
      const { vi, en } = detail.content;
      expect(en.paragraphs.map((p) => p.length)).toEqual(vi.paragraphs.map((p) => p.length));
      expect(en.prizes.map((prize) => prize.amount)).toEqual(vi.prizes.map((prize) => prize.amount));
      expect(en.prizes.map((prize) => Boolean(prize.note))).toEqual(vi.prizes.map((prize) => Boolean(prize.note)));
      expect(vi.unit).not.toBe("");
      expect(en.unit).not.toBe("");
    }
  });

  it("matches the spec quantities and prize values", () => {
    const bySlug = Object.fromEntries(AWARD_DETAILS.map((detail) => [detail.slug, detail]));
    expect(bySlug["top-talent"].quantity).toBe("10");
    expect(bySlug["top-project"].content.vi.prizes[0].amount).toBe("15.000.000 VNĐ");
    expect(bySlug["signature-2025-creator"].content.vi.prizes.map((prize) => prize.amount)).toEqual(["5.000.000 VNĐ", "8.000.000 VNĐ"]);
    expect(bySlug.mvp.content.vi.prizes[0].amount).toBe("15.000.000 VNĐ");
  });

  it("keeps the full spec name as the nav name even when the label wraps", () => {
    const signature = AWARD_DETAILS.find((detail) => detail.slug === "signature-2025-creator");
    expect(signature?.navName).toBe("Signature 2025 - Creator");
    expect(signature?.navLines).toEqual(["Signature 2025", "Creator"]);
  });
});

describe("awards page messages", () => {
  it("has the same keys in VI and EN", () => {
    expect(Object.keys(getAwardsPageMessages("en")).sort()).toEqual(Object.keys(getAwardsPageMessages("vi")).sort());
    expect(getAwardsPageMessages("vi").title).toBe("Hệ thống giải thưởng SAA 2025");
  });
});
