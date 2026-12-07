import * as React from "react";
import { redirect } from "next/navigation";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import { CheckoutView } from "@/components/customer/checkout-view";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function CheckoutPage() {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "customer") {
    redirect("/login?next=/cart/checkout");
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
    <CheckoutView
      initialAddresses={initialAddresses}
      isDemoMode={isDemoMode}
    />
  );
}
