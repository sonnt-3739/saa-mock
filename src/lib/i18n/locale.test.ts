import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, toLocale } from "./locale";
import { getLoginMessages } from "./login-messages";

describe("toLocale", () => {
  it.each([
    ["vi", "vi"],
    ["en", "en"],
    ["EN", DEFAULT_LOCALE],
    ["fr", DEFAULT_LOCALE],
    [undefined, DEFAULT_LOCALE],
    ["", DEFAULT_LOCALE],
  ])("%s → %s", (input, expected) => {
    expect(toLocale(input)).toBe(expected);
  });
});

describe("getLoginMessages", () => {
  it("returns the spec copy for Vietnamese", () => {
    expect(getLoginMessages("vi").loginFailed).toBe("Đăng nhập không thành công. Vui lòng thử lại.");
  });

  it("has every key translated for English", () => {
    const vi = getLoginMessages("vi");
    const en = getLoginMessages("en");
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    expect(en.introLine1).not.toBe(vi.introLine1);
  });
});
