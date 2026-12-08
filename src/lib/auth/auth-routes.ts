export const LOGIN_PATH = "/login";
export const AFTER_LOGIN_PATH = "/todo";
export const AUTH_CALLBACK_PATH = "/auth/callback";
export const LOGIN_ERROR_PATH = `${LOGIN_PATH}?error=auth`;
export const PROTECTED_PATH_PREFIXES = ["/todo"];

const REDIRECT_BASE = "http://internal.invalid";
const UNSAFE_REDIRECT_CHARS = /[\u0000-\u001f\u007f\\]/;

export function toSafeRedirectPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || UNSAFE_REDIRECT_CHARS.test(next)) return AFTER_LOGIN_PATH;
  const url = new URL(next, REDIRECT_BASE);
  if (url.origin !== REDIRECT_BASE) return AFTER_LOGIN_PATH;
  return `${url.pathname}${url.search}`;
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
