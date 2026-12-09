import { afterEach, describe, expect, it, vi } from "vitest";
import { toSafeRedirectPath } from "./auth/auth-routes";
import { getSiteUrl, toSiteUrl } from "./site-url";

afterEach(() => vi.unstubAllEnvs());

describe("site url", () => {
  it("strips a trailing slash and builds absolute URLs on the configured host", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://127.0.0.1:3100/");
    expect(getSiteUrl()).toBe("http://127.0.0.1:3100");
    expect(toSiteUrl("/login?error=auth").toString()).toBe("http://127.0.0.1:3100/login?error=auth");
  });

  it("throws when the site URL is not configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(() => getSiteUrl()).toThrow("Missing NEXT_PUBLIC_SITE_URL");
  });
});

describe("toSiteUrl with sanitized redirect paths", () => {
  it.each(["/\\evil.example", "/../x", "/%2e%2e//evil.example", "/.//evil.example", "//evil.example"])("keeps the site host for %s", (input) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://127.0.0.1:3100");
    expect(toSiteUrl(toSafeRedirectPath(input)).host).toBe("127.0.0.1:3100");
  });
});
