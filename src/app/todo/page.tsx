import { redirect } from "next/navigation";
import { LOGIN_PATH } from "@/lib/auth/auth-routes";
import { createServerSupabaseClient } from "@/lib/supabase/create-server-supabase-client";

export const instant = false;

export default async function TodoPage() {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect(LOGIN_PATH);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#00101A] p-8 text-white">
      <p className="font-bold">{String(data.claims.email ?? "")}</p>
    </main>
  );
}
