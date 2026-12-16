import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_LAUNCH_AT, parseSiteLaunchAt } from "./site-launch-config";

describe("parseSiteLaunchAt", () => {
  it("reads a valid ISO-8601 value", () => {
    expect(parseSiteLaunchAt("2026-12-20T09:00:00+07:00").toISOString()).toBe("2026-12-20T02:00:00.000Z");
  });

  it.each([undefined, "", "   ", "not-a-date", "2026-13-45"])("falls back to the default for %j", (value) => {
    expect(parseSiteLaunchAt(value).toISOString()).toBe(new Date(DEFAULT_SITE_LAUNCH_AT).toISOString());
  });

  it("defaults to a moment in the past so the site is open unless configured", () => {
    expect(new Date(DEFAULT_SITE_LAUNCH_AT).getTime()).toBeLessThan(new Date("2025-01-01T00:00:00Z").getTime());
  });
});
