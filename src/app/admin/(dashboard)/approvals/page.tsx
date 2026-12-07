import * as React from "react";
import {
  AdminApprovalQueue,
  type AuditEntryDTO,
  type PendingDriverReviewDTO,
  type PendingMerchantReviewDTO,
  type PendingProductReviewDTO,
} from "@/components/admin/admin-approval-queue";
import { MEDIA } from "@/config/media";
import { DEMO_MERCHANT_PRODUCTS } from "@/lib/merchant-demo-data";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getSupabaseServiceRoleKey,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const DEMO_PENDING_PRODUCTS: PendingProductReviewDTO[] =
  DEMO_MERCHANT_PRODUCTS.filter((p) => p.approval_status === "pending").map(
    (p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      image_url: p.image_url,
      merchant_name: "Toko Kelontong Padamara",
      created_at: p.created_at,
    })
  );

const DEMO_PENDING_MERCHANTS: PendingMerchantReviewDTO[] = [
  {
    id: "demo-m-pending-1",
    name: "Warung Kelontong Sejahtera",
    owner_name: "Pak Arman",
    category: "sembako",
    address: "Jl. Gerbang Timur Kampus No. 18",
    description:
      "Menyediakan beras, minyak, telur, air galon, dan snack harian khusus mahasiswa.",
    cover_url: MEDIA.merchants.tokoMurahJaya.cover.src,
    logo_url: MEDIA.merchants.tokoMurahJaya.logo.src,
    created_at: "2026-12-07T03:00:00Z",
  },
];

const DEMO_PENDING_DRIVERS: PendingDriverReviewDTO[] = [
  {
    id: "demo-d-pending-1",
    full_name: "Farhan Hakim",
    phone: "081234560012",
    student_id: "220681234",
    university: "Universitas Padamara",
    ktm_signed_url: MEDIA.drivers.driver2.src,
    created_at: "2026-12-07T04:15:00Z",
  },
];

const DEMO_AUDIT_LOG: AuditEntryDTO[] = [
  {
    id: "audit-1",
    entity: "Produk",
    title: "Beras Pulen Premium 5 kg",
    decision: "Disetujui",
    reviewer: "Admin Padamara",
    reviewed_at: "2026-12-06T08:00:00Z",
  },
  {
    id: "audit-2",
    entity: "Produk",
    title: "Sabun Mandi Cair Refill 450ml",
    decision: "Ditolak",
    reviewer: "Admin Padamara",
    reviewed_at: "2026-12-06T14:20:00Z",
    reason:
      "Mohon cantumkan merek/varian aroma yang jelas pada nama atau deskripsi produk.",
  },
];

export default async function AdminApprovalsPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AdminApprovalQueue
        initialProducts={DEMO_PENDING_PRODUCTS}
        initialMerchants={DEMO_PENDING_MERCHANTS}
        initialDrivers={DEMO_PENDING_DRIVERS}
        initialAuditLog={DEMO_AUDIT_LOG}
        isDemoMode
      />
    );
  }

  const supabase = await createServerSupabaseClient();

  const [
    { data: pendingProductsData },
    { data: pendingMerchantsData },
    { data: pendingDriversData },
    { data: reviewedProductsData },
  ] = await Promise.all([
    supabase
      .from("menu_items")
      .select("id, name, description, price, image_url, created_at, merchant_id")
      .eq("approval_status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("merchants")
      .select("id, name, owner_id, category, address, description, cover_url, logo_url, created_at")
      .eq("is_verified", false)
      .is("rejection_reason", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("drivers")
      .select("id, student_id, university, ktm_url, created_at")
      .eq("is_verified", false)
      .is("rejection_reason", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("menu_items")
      .select("id, name, approval_status, rejection_reason, reviewed_at")
      .in("approval_status", ["approved", "rejected"])
      .not("reviewed_at", "is", null)
      .order("reviewed_at", { ascending: false })
      .limit(8),
  ]);

  // Fetch merchant names for pending products
  const merchantIds = Array.from(
    new Set((pendingProductsData ?? []).map((p) => p.merchant_id))
  );
  const merchantNameMap = new Map<string, string>();
  if (merchantIds.length > 0) {
    const { data: merchantRows } = await supabase
      .from("merchants")
      .select("id, name")
      .in("id", merchantIds);
    (merchantRows ?? []).forEach((m) => merchantNameMap.set(m.id, m.name));
  }

  // Fetch profile names for pending merchants & drivers
  const profileIds = Array.from(
    new Set([
      ...(pendingMerchantsData ?? []).map((m) => m.owner_id),
      ...(pendingDriversData ?? []).map((d) => d.id),
    ])
  );
  const profileMap = new Map<string, { full_name: string; phone: string | null }>();
  if (profileIds.length > 0) {
    const { data: profileRows } = await supabase
      .from("profiles")
      .select("id, full_name, phone")
      .in("id", profileIds);
    (profileRows ?? []).forEach((p) =>
      profileMap.set(p.id, { full_name: p.full_name, phone: p.phone })
    );
  }

  // Generate signed URLs for private KTM photos
  const ktmSignedMap = new Map<string, string | null>();
  if ((pendingDriversData ?? []).length > 0 && getSupabaseServiceRoleKey()) {
    const admin = createAdminSupabaseClient();
    await Promise.all(
      (pendingDriversData ?? []).map(async (d) => {
        const { data: signed } = await admin.storage
          .from("ktm")
          .createSignedUrl(d.ktm_url, 3600);
        ktmSignedMap.set(d.id, signed?.signedUrl ?? null);
      })
    );
  }

  const initialProducts: PendingProductReviewDTO[] = (
    pendingProductsData ?? []
  ).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    price: row.price,
    image_url: row.image_url,
    merchant_name: merchantNameMap.get(row.merchant_id) ?? "Mitra Toko",
    created_at: row.created_at,
  }));

  const initialMerchants: PendingMerchantReviewDTO[] = (
    pendingMerchantsData ?? []
  ).map((row) => ({
    id: row.id,
    name: row.name,
    owner_name: profileMap.get(row.owner_id)?.full_name ?? "Pemilik Toko",
    category: row.category,
    address: row.address,
    description: row.description ?? "",
    cover_url: row.cover_url,
    logo_url: row.logo_url,
    created_at: row.created_at,
  }));

  const initialDrivers: PendingDriverReviewDTO[] = (
    pendingDriversData ?? []
  ).map((row) => ({
    id: row.id,
    full_name: profileMap.get(row.id)?.full_name ?? "Calon Driver",
    phone: profileMap.get(row.id)?.phone ?? null,
    student_id: row.student_id,
    university: row.university,
    ktm_signed_url: ktmSignedMap.get(row.id) ?? null,
    created_at: row.created_at,
  }));

  const initialAuditLog: AuditEntryDTO[] = (reviewedProductsData ?? []).map(
    (row) => ({
      id: row.id,
      entity: "Produk",
      title: row.name,
      decision: row.approval_status === "approved" ? "Disetujui" : "Ditolak",
      reviewer: "Admin PADAMARA",
      reviewed_at: row.reviewed_at ?? new Date().toISOString(),
      reason: row.rejection_reason,
    })
  );

  return (
    <AdminApprovalQueue
      initialProducts={initialProducts}
      initialMerchants={initialMerchants}
      initialDrivers={initialDrivers}
      initialAuditLog={initialAuditLog}
      isDemoMode={false}
    />
  );
}

