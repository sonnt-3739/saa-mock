import { NextResponse, type NextRequest } from "next/server";
import { LOGIN_ERROR_PATH, toSafeRedirectPath } from "@/lib/auth/auth-routes";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(toSafeRedirectPath(searchParams.get("next")), origin));
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
  }

  return NextResponse.redirect(new URL(LOGIN_ERROR_PATH, origin));
}
