export const LOGIN_PATH = "/login";
export const AFTER_LOGIN_PATH = "/";
export const AUTH_CALLBACK_PATH = "/auth/callback";
export const PRELAUNCH_PATH = "/prelaunch";
export const LOGIN_ERROR_PATH = `${LOGIN_PATH}?error=auth`;
export const PUBLIC_PATH_PREFIXES = [LOGIN_PATH, AUTH_CALLBACK_PATH, PRELAUNCH_PATH];

const REDIRECT_BASE = "http://internal.invalid";
const UNSAFE_REDIRECT_CHARS = /[\u0000-\u001f\u007f\\]/;

export function toSafeRedirectPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || UNSAFE_REDIRECT_CHARS.test(next)) {
    return AFTER_LOGIN_PATH;
  }
  try {
    const url = new URL(next, REDIRECT_BASE);
    const path = `${url.pathname}${url.search}`;
    if (url.origin !== REDIRECT_BASE || path.startsWith("//")) return AFTER_LOGIN_PATH;
    return path;
  } catch {
    return AFTER_LOGIN_PATH;
  }
}

export function isProtectedPath(pathname: string): boolean {
  return !PUBLIC_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
