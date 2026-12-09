"use server";

import { redirect } from "next/navigation";
import { LOGIN_PATH } from "@/lib/auth/auth-routes";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

export async function signOut(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect(LOGIN_PATH);
}
