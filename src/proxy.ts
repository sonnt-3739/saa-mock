import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPath, LOGIN_PATH } from "@/lib/auth/auth-routes";
import { toSiteUrl } from "@/lib/site-url";
import { refreshSessionInProxy } from "@/lib/supabase/refresh-session-in-proxy";

export async function proxy(request: NextRequest) {
  const { response, isSignedIn } = await refreshSessionInProxy(request);

  if (!isSignedIn && isProtectedPath(request.nextUrl.pathname)) {
    const loginUrl = toSiteUrl(LOGIN_PATH);
    const redirectResponse = NextResponse.redirect(loginUrl);
    for (const cookie of response.cookies.getAll()) redirectResponse.cookies.set(cookie);
    const cacheControl = response.headers.get("Cache-Control");
    if (cacheControl) redirectResponse.headers.set("Cache-Control", cacheControl);
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
