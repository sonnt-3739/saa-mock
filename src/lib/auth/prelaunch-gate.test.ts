import { describe, expect, it } from "vitest";
import { AFTER_LOGIN_PATH, PRELAUNCH_PATH } from "./auth-routes";
import { isBeforeLaunch, resolvePrelaunchRedirect } from "./prelaunch-gate";

const LAUNCH = new Date("2026-12-20T02:00:00.000Z");
const BEFORE = new Date(LAUNCH.getTime() - 1);
const AFTER = new Date(LAUNCH.getTime() + 1);

describe("isBeforeLaunch", () => {
  it("is true only strictly before the launch instant", () => {
    expect(isBeforeLaunch(BEFORE, LAUNCH)).toBe(true);
    expect(isBeforeLaunch(LAUNCH, LAUNCH)).toBe(false);
    expect(isBeforeLaunch(AFTER, LAUNCH)).toBe(false);
  });
});

describe("resolvePrelaunchRedirect before launch", () => {
  it.each(["/", "/login", "/auth/callback", "/sun-kudos", "/sun-kudos/123", "/awards-information", "/prelaunchx", "/prelaunch/extra"])(
    "sends %s to the prelaunch page",
    (path) => {
      expect(resolvePrelaunchRedirect(path, BEFORE, LAUNCH)).toBe(PRELAUNCH_PATH);
    },
  );

  it.each(["/prelaunch", "/prelaunch/"])("leaves %s alone", (path) => {
    expect(resolvePrelaunchRedirect(path, BEFORE, LAUNCH)).toBeNull();
  });
});

describe("resolvePrelaunchRedirect at and after launch", () => {
  it.each([LAUNCH, AFTER])("sends the prelaunch page home at %s", (now) => {
    expect(resolvePrelaunchRedirect("/prelaunch", now, LAUNCH)).toBe(AFTER_LOGIN_PATH);
    expect(resolvePrelaunchRedirect("/prelaunch/", now, LAUNCH)).toBe(AFTER_LOGIN_PATH);
  });

  it.each(["/", "/login", "/auth/callback", "/sun-kudos", "/prelaunchx"])("leaves %s alone", (path) => {
    expect(resolvePrelaunchRedirect(path, AFTER, LAUNCH)).toBeNull();
  });
});
