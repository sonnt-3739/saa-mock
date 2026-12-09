import { describe, expect, it } from "vitest";
import { formatKudoTime } from "./format-kudo-time";

describe("formatKudoTime", () => {
  it("formats as HH:mm - MM/DD/YYYY in Vietnam time", () => {
    expect(formatKudoTime("2025-10-30T03:00:00Z")).toBe("10:00 - 10/30/2025");
  });

  it("rolls the date over at Vietnam midnight, not UTC midnight", () => {
    expect(formatKudoTime("2025-10-30T17:05:00Z")).toBe("00:05 - 10/31/2025");
  });

  it("uses 24-hour time", () => {
    expect(formatKudoTime("2025-12-31T13:30:00+07:00")).toBe("13:30 - 12/31/2025");
  });

  it("returns an empty string for an invalid timestamp instead of throwing", () => {
    expect(formatKudoTime("not-a-date")).toBe("");
  });
});
