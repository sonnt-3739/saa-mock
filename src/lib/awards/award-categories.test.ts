import { describe, expect, it } from "vitest";
import { AWARD_CATEGORIES, getAwardDetailsHref } from "./award-categories";

describe("AWARD_CATEGORIES", () => {
  it("lists the six spec categories in order with unique slugs", () => {
    expect(AWARD_CATEGORIES.map((award) => award.slug)).toEqual([
      "top-talent", "top-project", "top-project-leader", "best-manager", "signature-2025-creator", "mvp",
    ]);
  });

  it("has a VI and EN description and an image for every category", () => {
    for (const award of AWARD_CATEGORIES) {
      expect(award.description.vi).not.toBe("");
      expect(award.description.en).not.toBe("");
      expect(award.imageSrc).toMatch(/^\/images\/home\/award-.+\.png$/);
    }
  });
});

describe("getAwardDetailsHref", () => {
  it("links to the awards information page anchored by slug", () => {
    expect(getAwardDetailsHref("top-talent")).toBe("/awards-information#top-talent");
  });
});
