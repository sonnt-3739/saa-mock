import { NextResponse, type NextRequest } from "next/server";
import { AFTER_LOGIN_PATH, isProtectedPath, LOGIN_PATH } from "@/lib/auth/auth-routes";
import { resolvePrelaunchRedirect } from "@/lib/auth/prelaunch-gate";
import { getSiteLaunchAt } from "@/lib/event/site-launch-config";
import { toSiteUrl } from "@/lib/site-url";
import { refreshSessionInProxy } from "@/lib/supabase/refresh-session-in-proxy";

function redirectKeepingSession(target: string, sessionResponse: NextResponse) {
  const redirectResponse = NextResponse.redirect(toSiteUrl(target));
  for (const cookie of sessionResponse.cookies.getAll()) redirectResponse.cookies.set(cookie);
  const cacheControl = sessionResponse.headers.get("Cache-Control");
  if (cacheControl) redirectResponse.headers.set("Cache-Control", cacheControl);
  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const prelaunchTarget = resolvePrelaunchRedirect(pathname, new Date(), getSiteLaunchAt());
  if (prelaunchTarget) {
    const redirectResponse = NextResponse.redirect(toSiteUrl(prelaunchTarget));
    redirectResponse.headers.set("Cache-Control", "private, no-store");
    return redirectResponse;
  }

  const { response, isSignedIn } = await refreshSessionInProxy(request);

  if (!isSignedIn && isProtectedPath(pathname)) return redirectKeepingSession(LOGIN_PATH, response);
  if (isSignedIn && pathname === LOGIN_PATH) return redirectKeepingSession(AFTER_LOGIN_PATH, response);

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
