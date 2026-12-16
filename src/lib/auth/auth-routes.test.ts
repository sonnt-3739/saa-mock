import { describe, expect, it } from "vitest";
import { AFTER_LOGIN_PATH, isProtectedPath, toSafeRedirectPath } from "./auth-routes";

describe("toSafeRedirectPath", () => {
  it.each([
    [undefined, AFTER_LOGIN_PATH],
    [null, AFTER_LOGIN_PATH],
    ["", AFTER_LOGIN_PATH],
    ["https://evil.example", AFTER_LOGIN_PATH],
    ["//evil.example", AFTER_LOGIN_PATH],
    ["/\\evil.example", AFTER_LOGIN_PATH],
    ["todo", AFTER_LOGIN_PATH],
    ["/\t/evil.example", AFTER_LOGIN_PATH],
    ["/\n/evil.example", AFTER_LOGIN_PATH],
    ["/\r/evil.example", AFTER_LOGIN_PATH],
    ["/.//evil.example", AFTER_LOGIN_PATH],
    ["/a/..//evil.example", AFTER_LOGIN_PATH],
    ["/%2e//evil.example", AFTER_LOGIN_PATH],
    ["//[", AFTER_LOGIN_PATH],
    ["// %2f", AFTER_LOGIN_PATH],
  ])("falls back to %s → %s for unsafe or empty input", (input, expected) => {
    expect(toSafeRedirectPath(input)).toBe(expected);
  });

  it.each(["/%2F/evil.example", "/%09/evil.example"])("keeps still-encoded %s as a harmless internal path", (input) => {
    expect(toSafeRedirectPath(input)).toBe(input);
  });

  it("keeps an internal path with its query", () => {
    expect(toSafeRedirectPath("/todo/42?tab=done")).toBe("/todo/42?tab=done");
  });
});

describe("isProtectedPath", () => {
  it.each([
    ["/", true],
    ["/awards-information", true],
    ["/profile", true],
    ["/kudos/new", true],
    ["/login", false],
    ["/auth/callback", false],
    ["/prelaunch", false],
    ["/login/", false],
    ["/loginx", true],
  ])("%s → %s", (path, expected) => {
    expect(isProtectedPath(path)).toBe(expected);
  });
});

describe("AFTER_LOGIN_PATH", () => {
  it("lands on the homepage", () => {
    expect(AFTER_LOGIN_PATH).toBe("/");
  });
});
