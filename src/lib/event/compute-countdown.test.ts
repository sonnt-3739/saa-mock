import { describe, expect, it } from "vitest";
import { computeCountdown, toCappedTwoDigits, toTwoDigits } from "./compute-countdown";

const EVENT = new Date("2026-12-17T18:30:00+07:00");

describe("computeCountdown", () => {
  it("splits the remaining time into days, hours and minutes", () => {
    expect(computeCountdown(EVENT, new Date("2026-12-10T10:00:00+07:00"))).toEqual({
      days: 7, hours: 8, minutes: 30, isOver: false,
    });
  });

  it("rounds partial minutes down", () => {
    expect(computeCountdown(EVENT, new Date("2026-12-17T18:28:30+07:00"))).toEqual({
      days: 0, hours: 0, minutes: 1, isOver: false,
    });
  });

  it("is not over with less than a minute left", () => {
    expect(computeCountdown(EVENT, new Date("2026-12-17T18:29:59+07:00"))).toEqual({
      days: 0, hours: 0, minutes: 0, isOver: false,
    });
  });

  it.each(["2026-12-17T18:30:00+07:00", "2027-01-01T00:00:00+07:00"])("is over and zeroed at or after the event (%s)", (now) => {
    expect(computeCountdown(EVENT, new Date(now))).toEqual({ days: 0, hours: 0, minutes: 0, isOver: true });
  });

  it("keeps counting days above 99", () => {
    expect(computeCountdown(EVENT, new Date("2026-06-01T18:30:00+07:00")).days).toBe(199);
  });
});

describe("toTwoDigits", () => {
  it.each([[0, "00"], [7, "07"], [30, "30"], [199, "199"]])("%i → %s", (value, expected) => {
    expect(toTwoDigits(value)).toBe(expected);
  });
});

describe("toCappedTwoDigits", () => {
  it.each([[0, "00"], [7, "07"], [99, "99"], [100, "99"], [365, "99"]])("%i → %s", (value, expected) => {
    expect(toCappedTwoDigits(value)).toBe(expected);
  });
});
