"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { rejectionReasonSchema } from "@/lib/validators/merchant";

export interface AdminActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

async function requireAdminClient() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Silakan masuk sebagai Admin terlebih dahulu." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", user.id)
    .single();

  if (!profile || profile.is_suspended || profile.role !== "admin") {
    return { error: "Akses ditolak. Hanya Admin yang dapat melakukan aksi ini." };
  }

  return { supabase, adminId: user.id };
}

export async function approveMenuItemAction(
  itemId: string
): Promise<AdminActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await requireAdminClient();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data, error } = await ctx.supabase
    .from("menu_items")
    .update({
      approval_status: "approved",
      rejection_reason: null,
    })
    .eq("id", itemId)
    .eq("approval_status", "pending")
    .select("id")
    .maybeSingle();

  if (error) return { success: false, error: error.message };
  if (!data) {
    return { success: false, error: "Produk tidak ditemukan atau sudah ditinjau." };
  }

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/merchant/menu");
  return { success: true, message: "Produk disetujui dan kini tampil ke pelanggan." };
}

export async function bulkApproveMenuItemsAction(
  itemIds: string[]
): Promise<AdminActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  if (itemIds.length === 0) {
    return { success: false, error: "Pilih minimal satu produk terlebih dahulu." };
  }

  const ctx = await requireAdminClient();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data, error } = await ctx.supabase
    .from("menu_items")
    .update({
      approval_status: "approved",
      rejection_reason: null,
    })
    .in("id", itemIds)
    .eq("approval_status", "pending")
    .select("id");

  if (error) return { success: false, error: error.message };
  if (data.length !== itemIds.length) {
    return {
      success: false,
      error: `${data.length} dari ${itemIds.length} produk disetujui. Muat ulang antrean dan tinjau sisanya.`,
    };
  }

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/merchant/menu");
  return {
    success: true,
    message: `${itemIds.length} produk berhasil disetujui sekaligus.`,
  };
}

export async function rejectMenuItemAction(
  itemId: string,
  reason: string
): Promise<AdminActionResult> {
  const parsed = rejectionReasonSchema.safeParse({ reason });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Alasan penolakan minimal 10 karakter.",
    };
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await requireAdminClient();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data, error } = await ctx.supabase
    .from("menu_items")
    .update({
      approval_status: "rejected",
      rejection_reason: parsed.data.reason,
    })
    .eq("id", itemId)
    .eq("approval_status", "pending")
    .select("id")
    .maybeSingle();

  if (error) return { success: false, error: error.message };
  if (!data) {
    return { success: false, error: "Produk tidak ditemukan atau sudah ditinjau." };
  }

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/merchant/menu");
  return { success: true, message: "Produk ditolak dengan catatan untuk penjual." };
}

export async function reviewMerchantAction(
  merchantId: string,
  approve: boolean,
  reason?: string
): Promise<AdminActionResult> {
  if (!approve) {
    const parsed = rejectionReasonSchema.safeParse({ reason: reason ?? "" });
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.errors[0]?.message ??
          "Alasan penolakan toko minimal 10 karakter.",
      };
    }
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await requireAdminClient();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data, error } = await ctx.supabase
    .from("merchants")
    .update({
      is_verified: approve,
      rejection_reason: approve ? null : (reason ?? "").trim(),
    })
    .eq("id", merchantId)
    .eq("is_verified", false)
    .select("id")
    .maybeSingle();

  if (error) return { success: false, error: error.message };
  if (!data) {
    return { success: false, error: "Toko tidak ditemukan atau sudah ditinjau." };
  }

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/merchant", "layout");
  return {
    success: true,
    message: approve
      ? "Mitra toko berhasil diverifikasi!"
      : "Pengajuan mitra toko ditolak dengan catatan.",
  };
}

export async function reviewDriverAction(
  driverId: string,
  approve: boolean,
  reason?: string
): Promise<AdminActionResult> {
  if (!approve) {
    const parsed = rejectionReasonSchema.safeParse({ reason: reason ?? "" });
    if (!parsed.success) {
      return {
        success: false,
        error:
          parsed.error.errors[0]?.message ??
          "Alasan penolakan driver minimal 10 karakter.",
      };
    }
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await requireAdminClient();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { data, error } = await ctx.supabase
    .from("drivers")
    .update({
      is_verified: approve,
      rejection_reason: approve ? null : (reason ?? "").trim(),
    })
    .eq("id", driverId)
    .eq("is_verified", false)
    .select("id")
    .maybeSingle();

  if (error) return { success: false, error: error.message };
  if (!data) {
    return { success: false, error: "Driver tidak ditemukan atau sudah ditinjau." };
  }

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/driver", "layout");
  return {
    success: true,
    message: approve
      ? "Driver mahasiswa berhasil diverifikasi!"
      : "Pengajuan driver mahasiswa ditolak dengan catatan.",
  };
}

