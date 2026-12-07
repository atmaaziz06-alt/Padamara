import * as React from "react";
import { redirect } from "next/navigation";
import { MerchantShell } from "@/components/merchant/merchant-shell";
import { VerificationHoldingScreen } from "@/components/shared/verification-holding-screen";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserSession } from "@/lib/supabase/session";

export default async function MerchantDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserSession();
  if (!session || session.profile.role !== "merchant") {
    redirect("/merchant/login");
  }

  if (!isSupabaseConfigured()) {
    if (session.demoMeta?.isVerified === false) {
      return (
        <VerificationHoldingScreen
          role="merchant"
          title={session.demoMeta.storeName ?? session.profile.full_name}
          subtitle="Tim admin PADAMARA sedang meninjau informasi toko Anda. Proses ini memastikan kualitas dan keamanan bagi seluruh pelanggan kampus."
        />
      );
    }
    return (
      <MerchantShell
        storeName={session.demoMeta?.storeName ?? "Toko Kelontong Padamara"}
        ownerName={session.profile.full_name}
      >
        {children}
      </MerchantShell>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, is_verified, is_open, rejection_reason")
    .eq("owner_id", session.userId)
    .single();

  if (!merchant || !merchant.is_verified) {
    return (
      <VerificationHoldingScreen
        role="merchant"
        title={merchant?.name ?? session.profile.full_name}
        subtitle="Tim admin PADAMARA sedang meninjau informasi toko Anda. Proses ini memastikan kualitas dan keamanan bagi seluruh pelanggan kampus."
        rejectionReason={merchant?.rejection_reason}
      />
    );
  }

  return (
    <MerchantShell
      storeName={merchant.name}
      isStoreOpen={merchant.is_open}
      ownerName={session.profile.full_name}
    >
      {children}
    </MerchantShell>
  );
}
