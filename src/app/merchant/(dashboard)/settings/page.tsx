import * as React from "react";
import { MerchantProfileEditor } from "@/components/merchant/merchant-profile-editor";
import {
  DEFAULT_OPENING_HOURS,
  DEMO_MERCHANT_PROFILE,
  type MerchantProfileDTO,
  type OpeningHoursMap,
} from "@/lib/merchant-demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function MerchantSettingsPage() {
  if (!isSupabaseConfigured()) {
    return (
      <MerchantProfileEditor
        initialProfile={DEMO_MERCHANT_PROFILE}
        isDemoMode
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <MerchantProfileEditor
        initialProfile={DEMO_MERCHANT_PROFILE}
        isDemoMode={false}
      />
    );
  }

  const { data: merchant } = await supabase
    .from("merchants")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  if (!merchant) {
    return (
      <MerchantProfileEditor
        initialProfile={DEMO_MERCHANT_PROFILE}
        isDemoMode={false}
      />
    );
  }

  const profile: MerchantProfileDTO = {
    id: merchant.id,
    name: merchant.name,
    slug: merchant.slug,
    category: merchant.category,
    address: merchant.address,
    description: merchant.description ?? "",
    cover_url: merchant.cover_url,
    logo_url: merchant.logo_url,
    is_open: merchant.is_open,
    is_verified: merchant.is_verified,
    opening_hours:
      merchant.opening_hours && typeof merchant.opening_hours === "object"
        ? (merchant.opening_hours as unknown as OpeningHoursMap)
        : DEFAULT_OPENING_HOURS,
  };

  return (
    <MerchantProfileEditor initialProfile={profile} isDemoMode={false} />
  );
}

