import { describe, expect, it } from "vitest";
import { DEFAULT_EVENT_START_AT, formatEventDate, parseEventStartAt } from "./event-config";

describe("parseEventStartAt", () => {
  it("reads a valid ISO-8601 value", () => {
    expect(parseEventStartAt("2026-12-17T18:30:00+07:00").toISOString()).toBe("2026-12-17T11:30:00.000Z");
  });

  it.each([undefined, "", "not-a-date", "2026-13-45"])("falls back to the default for %s", (value) => {
    expect(parseEventStartAt(value).toISOString()).toBe(new Date(DEFAULT_EVENT_START_AT).toISOString());
  });
});

describe("formatEventDate", () => {
  it("formats as dd/mm/yyyy in Vietnam time", () => {
    expect(formatEventDate(new Date("2026-12-17T18:30:00+07:00"))).toBe("17/12/2026");
  });

  it("uses Vietnam time even when UTC is on the previous day", () => {
    expect(formatEventDate(new Date("2026-12-16T18:00:00Z"))).toBe("17/12/2026");
  });
});
