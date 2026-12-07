import * as React from "react";
import { redirect } from "next/navigation";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import { CustomerProfileHub } from "@/components/customer/customer-profile-hub";
import { MEDIA } from "@/config/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function CustomerProfilePage() {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "customer") {
    redirect("/login?next=/profile");
  }

  const isDemoMode = !isSupabaseConfigured();
  let initialAddresses: SavedAddressDTO[] | undefined;

  if (!isDemoMode) {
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
    <CustomerProfileHub
      initialProfile={{
        userId: session.userId,
        email: session.email,
        fullName: session.profile.full_name || "Pelanggan PADAMARA",
        username:
          session.profile.username ||
          session.profile.full_name.toLowerCase().replace(/[^a-z0-9_]/g, "_") ||
          "pelanggan",
        avatarUrl: session.profile.avatar_url || MEDIA.avatars.customer1.src,
        phone: session.profile.phone ?? "",
        notifyOrderUpdates: session.profile.notify_order_updates ?? true,
        notifyPromos: session.profile.notify_promos ?? true,
      }}
      initialAddresses={initialAddresses}
      isDemoMode={isDemoMode}
    />
  );
}
