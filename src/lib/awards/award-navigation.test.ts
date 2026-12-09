import { describe, expect, it } from "vitest";
import { getActiveAwardSlug, toAwardSlug } from "./award-navigation";

const SECTIONS = [
  { slug: "top-talent", top: 600 },
  { slug: "top-project", top: 1400 },
  { slug: "mvp", top: 2200 },
];

describe("getActiveAwardSlug", () => {
  it("picks the first section before any section reaches the activation line", () => {
    expect(getActiveAwardSlug(SECTIONS, 100)).toBe("top-talent");
  });

  it("picks the last section whose top is at or above the activation line", () => {
    expect(getActiveAwardSlug(SECTIONS, 1400)).toBe("top-project");
    expect(getActiveAwardSlug(SECTIONS, 2199)).toBe("top-project");
    expect(getActiveAwardSlug(SECTIONS, 5000)).toBe("mvp");
  });

  it("does not depend on input order", () => {
    expect(getActiveAwardSlug([...SECTIONS].reverse(), 1500)).toBe("top-project");
  });

  it("returns null for no sections", () => {
    expect(getActiveAwardSlug([], 100)).toBeNull();
  });
});

describe("toAwardSlug", () => {
  it.each([
    ["#mvp", "mvp"],
    ["mvp", "mvp"],
    ["#best-manager", "best-manager"],
  ])("accepts a known slug %s", (hash, expected) => {
    expect(toAwardSlug(hash)).toBe(expected);
  });

  it.each(["", "#", "#unknown", "#MVP", "#<script>", "#top-talent?x=1"])("rejects %s", (hash) => {
    expect(toAwardSlug(hash)).toBeNull();
  });
});
