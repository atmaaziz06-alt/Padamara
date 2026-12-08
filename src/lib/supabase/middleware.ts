import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  DEMO_SESSION_COOKIE,
  parseDemoSession,
} from "@/lib/demo-auth";
import type { Database, UserRole } from "@/types/database.types";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

const PUBLIC_AUTH_ROUTES = new Set([
  "/login",
  "/register",
  "/merchant/login",
  "/merchant/register",
  "/driver/login",
  "/driver/register",
  "/admin/login",
  "/auth/callback",
]);

function getRequiredRoleForPath(pathname: string): {
  role: UserRole;
  loginPath: string;
} | null {
  if (PUBLIC_AUTH_ROUTES.has(pathname)) {
    return null;
  }

  if (pathname === "/merchant" || pathname.startsWith("/merchant/")) {
    return { role: "merchant", loginPath: "/merchant/login" };
  }

  if (pathname === "/driver" || pathname.startsWith("/driver/")) {
    return { role: "driver", loginPath: "/driver/login" };
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return { role: "admin", loginPath: "/admin/login" };
  }

  if (
    pathname === "/cart/checkout" ||
    pathname.startsWith("/cart/checkout/") ||
    pathname === "/orders" ||
    pathname.startsWith("/orders/") ||
    pathname === "/profile" ||
    pathname.startsWith("/profile/")
  ) {
    return { role: "customer", loginPath: "/login" };
  }

  return null;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const requirement = getRequiredRoleForPath(pathname);

  const env = getSupabasePublicEnv();
  const rawDemoCookie = request.cookies.get(DEMO_SESSION_COOKIE)?.value;
  const demoSession = parseDemoSession(rawDemoCookie);

  if (!env || demoSession) {
    // Demo cookie remains valid when Supabase env/DNS is temporarily unavailable.
    if (requirement) {
      if (!demoSession) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = requirement.loginPath;
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }

      if (demoSession.role !== requirement.role) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = requirement.loginPath;
        loginUrl.searchParams.set("error", "role_mismatch");
        return NextResponse.redirect(loginUrl);
      }
    }
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (requirement) {
    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = requirement.loginPath;
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_suspended")
      .eq("id", user.id)
      .single();

    if (
      !profile ||
      profile.is_suspended ||
      profile.role !== requirement.role
    ) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = requirement.loginPath;
      loginUrl.searchParams.set("error", "role_mismatch");
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse;
}
