import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/login?error=unconfigured`);
  }

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_suspended")
        .eq("id", data.user.id)
        .single();

      if (profile && !profile.is_suspended && profile.role === "customer") {
        const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
        return NextResponse.redirect(`${origin}${safeNext}`);
      }

      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=role_mismatch`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
}

