import * as React from "react";
import { MerchantMenuManager } from "@/components/merchant/merchant-menu-manager";
import {
  DEMO_MERCHANT_CATEGORIES,
  DEMO_MERCHANT_PRODUCTS,
  type MerchantCategoryDTO,
  type MerchantMenuItemDTO,
} from "@/lib/merchant-demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function MerchantMenuPage() {
  if (!isSupabaseConfigured()) {
    return (
      <MerchantMenuManager
        initialItems={DEMO_MERCHANT_PRODUCTS}
        initialCategories={DEMO_MERCHANT_CATEGORIES}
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
      <MerchantMenuManager
        initialItems={[]}
        initialCategories={[]}
        isDemoMode={false}
      />
    );
  }

  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("owner_id", user.id)
    .single();

  if (!merchant) {
    return (
      <MerchantMenuManager
        initialItems={[]}
        initialCategories={[]}
        isDemoMode={false}
      />
    );
  }

  const [{ data: categoriesData }, { data: itemsData }] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id, name")
      .eq("merchant_id", merchant.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("menu_items")
      .select("*")
      .eq("merchant_id", merchant.id)
      .order("created_at", { ascending: false }),
  ]);

  const categories: MerchantCategoryDTO[] = (categoriesData ?? []).map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const items: MerchantMenuItemDTO[] = (itemsData ?? []).map((row) => ({
    id: row.id,
    merchant_id: row.merchant_id,
    category_id: row.category_id,
    name: row.name,
    description: row.description ?? "",
    price: row.price,
    image_url: row.image_url,
    is_available: row.is_available,
    approval_status: row.approval_status,
    rejection_reason: row.rejection_reason,
    reviewed_at: row.reviewed_at,
    created_at: row.created_at,
  }));

  return (
    <MerchantMenuManager
      initialItems={items}
      initialCategories={categories}
      isDemoMode={false}
    />
  );
}

