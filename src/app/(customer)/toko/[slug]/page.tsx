import * as React from "react";
import { notFound } from "next/navigation";
import { StoreDetailView } from "@/components/customer/store-detail-view";
import { MEDIA } from "@/config/media";
import {
  getDemoMerchantBySlug,
  type CatalogMerchantDTO,
} from "@/lib/catalog-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function StoreDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    const demoMerchant = getDemoMerchantBySlug(slug);
    if (!demoMerchant) notFound();
    return <StoreDetailView merchant={demoMerchant} />;
  }

  const supabase = await createServerSupabaseClient();
  const { data: merchantRow } = await supabase
    .from("merchants")
    .select("*")
    .eq("slug", slug)
    .eq("is_verified", true)
    .single();

  if (!merchantRow) {
    const fallbackDemo = getDemoMerchantBySlug(slug);
    if (!fallbackDemo) notFound();
    return <StoreDetailView merchant={fallbackDemo} />;
  }

  const [{ data: categories }, { data: items }] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id, name")
      .eq("merchant_id", merchantRow.id),
    supabase
      .from("menu_items")
      .select("id, name, description, price, image_url, category_id")
      .eq("merchant_id", merchantRow.id)
      .eq("approval_status", "approved")
      .eq("is_available", true)
      .order("created_at", { ascending: true }),
  ]);

  const catMap = new Map<string, string>();
  (categories ?? []).forEach((c) => catMap.set(c.id, c.name));

  const merchant: CatalogMerchantDTO = {
    id: merchantRow.id,
    slug: merchantRow.slug,
    name: merchantRow.name,
    category: merchantRow.category,
    address: merchantRow.address,
    description: merchantRow.description ?? "",
    lat: merchantRow.lat,
    lng: merchantRow.lng,
    cover_url: merchantRow.cover_url ?? MEDIA.placeholders.merchantCover.src,
    logo_url: merchantRow.logo_url ?? MEDIA.placeholders.merchantLogo.src,
    is_open: merchantRow.is_open,
    rating_avg: Number(merchantRow.rating_avg ?? 0),
    rating_count: merchantRow.rating_count ?? 0,
    products: (items ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description ?? "",
      price: item.price,
      image_url: item.image_url,
      category_name:
        (item.category_id && catMap.get(item.category_id)) || "Umum",
    })),
  };

  return <StoreDetailView merchant={merchant} />;
}

