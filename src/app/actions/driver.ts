"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface DriverActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function toggleDriverOnlineAction(
  isOnline: boolean
): Promise<DriverActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Silakan masuk sebagai Driver." };
  }

  const { error } = await supabase
    .from("drivers")
    .update({ is_online: isOnline })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/driver");
  return {
    success: true,
    message: isOnline ? "Status Online aktif." : "Status Offline aktif.",
  };
}

export async function claimOrderAction(
  orderId: string
): Promise<DriverActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("claim_order", {
    p_order_id: orderId,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  const payload = data as { success?: boolean; message?: string } | null;
  if (!payload?.success) {
    return {
      success: false,
      error: payload?.message ?? "Pesanan sudah diambil driver lain",
    };
  }

  revalidatePath("/driver");
  revalidatePath("/driver/orders");
  return { success: true, message: payload.message ?? "Pesanan berhasil diambil!" };
}

export async function updateDriverDeliveryStepAction(
  orderId: string,
  nextStatus: "picked_up" | "delivered"
): Promise<DriverActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Silakan masuk terlebih dahulu." };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: nextStatus })
    .eq("id", orderId)
    .eq("driver_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/driver");
  revalidatePath("/driver/orders");
  revalidatePath("/driver/earnings");
  return {
    success: true,
    message:
      nextStatus === "picked_up"
        ? "Barang ditandai sudah diambil dari toko."
        : "Pesanan selesai diantar!",
  };
}

export async function updateDriverLocationAction(
  lat: number,
  lng: number
): Promise<DriverActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Tidak terautentikasi." };

  const { error } = await supabase
    .from("drivers")
    .update({ current_lat: lat, current_lng: lng })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

