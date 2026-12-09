import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_ERROR_PATH, toSafeRedirectPath } from "@/lib/auth/auth-routes";
import { toSiteUrl } from "@/lib/site-url";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(toSiteUrl(toSafeRedirectPath(searchParams.get("next"))));
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
  }

  const response = NextResponse.redirect(toSiteUrl(LOGIN_ERROR_PATH));
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
