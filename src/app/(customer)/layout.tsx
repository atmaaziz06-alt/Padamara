import * as React from "react";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import type { CustomerAuthInfo } from "@/components/customer/customer-auth-context";
import { CustomerShell } from "@/components/customer/customer-shell";
import { MEDIA } from "@/config/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDemoMode = !isSupabaseConfigured();
  const session = await getCurrentUserSession();
  const isCustomer = session?.profile.role === "customer";

  const authInfo: CustomerAuthInfo = isCustomer
    ? {
        isAuthenticated: true,
        userId: session.userId,
        email: session.email,
        fullName: session.profile.full_name || "Pelanggan",
        username:
          session.profile.username ||
          session.profile.full_name.toLowerCase().replace(/[^a-z0-9_]/g, "_") ||
          "pelanggan",
        avatarUrl: session.profile.avatar_url || MEDIA.avatars.customer1.src,
        phone: session.profile.phone,
      }
    : {
        isAuthenticated: false,
        userId: null,
        email: null,
        fullName: null,
        username: null,
        avatarUrl: null,
        phone: null,
      };

  let initialAddresses: SavedAddressDTO[] | undefined;
  if (!isDemoMode && isCustomer && session) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", session.userId)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    initialAddresses = data ?? [];
  }

  return (
    <CustomerShell
      authInfo={authInfo}
      initialAddresses={initialAddresses}
      isDemoMode={isDemoMode}
    >
      {children}
    </CustomerShell>
  );
}
