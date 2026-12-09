import { describe, expect, it } from "vitest";
import {
  clampZoom,
  computeNamePositions,
  formatReceiptTime,
  matchesSunnerQuery,
  nameFontSize,
  ZOOM_MAX,
  ZOOM_MIN,
} from "@/lib/kudos/spotlight-layout";

const ids = Array.from({ length: 40 }, (_, i) => `profile-${i}-${i * 7919}`);

describe("matchesSunnerQuery", () => {
  it("ignores case and diacritics", () => {
    expect(matchesSunnerQuery("Nguyễn Hoàng Linh", "hoang")).toBe(true);
    expect(matchesSunnerQuery("Nguyễn Hoàng Linh", "LINH")).toBe(true);
    expect(matchesSunnerQuery("Đỗ hoàng Hiệp", "do hoang")).toBe(true);
  });
  it("maps đ to d in both directions", () => {
    expect(matchesSunnerQuery("Đỗ hoàng Hiệp", "d")).toBe(true);
    expect(matchesSunnerQuery("Dương thúy An", "đư")).toBe(true);
  });
  it("trims the query and rejects non matches", () => {
    expect(matchesSunnerQuery("Lê Kiều Trang", "  trang ")).toBe(true);
    expect(matchesSunnerQuery("Lê Kiều Trang", "linh")).toBe(false);
  });
});

describe("formatReceiptTime", () => {
  it("formats Vietnam time as hh:mmAM/PM", () => {
    expect(formatReceiptTime("2025-10-01T13:30:00Z")).toBe("08:30PM");
    expect(formatReceiptTime("2025-10-01T00:05:00Z")).toBe("07:05AM");
    expect(formatReceiptTime("2025-10-01T17:00:00Z")).toBe("12:00AM");
    expect(formatReceiptTime("2025-10-01T05:00:00Z")).toBe("12:00PM");
  });
  it("returns empty for invalid input", () => {
    expect(formatReceiptTime("nope")).toBe("");
  });
});

describe("computeNamePositions", () => {
  it("is deterministic and independent of input order", () => {
    const a = computeNamePositions(ids);
    const b = computeNamePositions([...ids].reverse());
    expect(a).toEqual(computeNamePositions(ids));
    for (const id of ids) expect(b.get(id)).toEqual(a.get(id));
  });
  it("places every id inside the board and outside reserved zones", () => {
    const positions = computeNamePositions(ids);
    expect(positions.size).toBe(ids.length);
    for (const { left, top } of positions.values()) {
      expect(left).toBeGreaterThanOrEqual(4);
      expect(left).toBeLessThanOrEqual(96);
      expect(top).toBeGreaterThanOrEqual(8);
      expect(top).toBeLessThanOrEqual(96);
      const inSearch = left < 24 && top < 16;
      const inTotal = left > 32 && left < 68 && top < 16;
      const inTicker = left < 46 && top > 84;
      expect(inSearch || inTotal || inTicker).toBe(false);
    }
  });
  it("handles zero and a single recipient", () => {
    expect(computeNamePositions([]).size).toBe(0);
    expect(computeNamePositions(["only"]).size).toBe(1);
  });
});

describe("nameFontSize", () => {
  it("scales within the Figma sizes", () => {
    expect(nameFontSize(1, 1, 1)).toBe(7);
    expect(nameFontSize(1, 1, 10)).toBe(7);
    expect(nameFontSize(10, 1, 10)).toBe(12);
    const mid = nameFontSize(5, 1, 10);
    expect(mid).toBeGreaterThan(7);
    expect(mid).toBeLessThan(12);
  });
});

describe("clampZoom", () => {
  it("clamps to the allowed range", () => {
    expect(clampZoom(0.1)).toBe(ZOOM_MIN);
    expect(clampZoom(9)).toBe(ZOOM_MAX);
    expect(clampZoom(1.23456)).toBe(1.23);
  });
});
