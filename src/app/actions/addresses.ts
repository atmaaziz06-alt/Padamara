"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { addressSchema, type AddressInput } from "@/lib/validators/address";

export interface SavedAddressDTO {
  id: string;
  label: string;
  address: string;
  lat: number;
  lng: number;
  notes: string | null;
  is_default: boolean;
  created_at: string;
}

export interface AddressActionResult<T = undefined> {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
}

export async function addAddressAction(
  input: AddressInput
): Promise<AddressActionResult<SavedAddressDTO>> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data alamat tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Silakan masuk untuk menyimpan alamat." };
  }

  // Ensure strictly 1 primary address if user selected isDefault
  if (parsed.data.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .eq("is_default", true);
  }

  const { data, error } = await supabase
    .from("addresses")
    .insert({
      user_id: user.id,
      label: parsed.data.label,
      address: parsed.data.address,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      notes: parsed.data.notes || null,
      is_default: parsed.data.isDefault,
    })
    .select("*")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Gagal menyimpan alamat baru.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/cart/checkout");
  revalidatePath("/");

  return {
    success: true,
    message: data.is_default
      ? "Alamat baru disimpan dan ditetapkan sebagai Alamat Utama."
      : "Alamat baru berhasil disimpan.",
    data,
  };
}

export async function updateAddressAction(
  id: string,
  input: AddressInput
): Promise<AddressActionResult<SavedAddressDTO>> {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data alamat tidak valid.",
    };
  }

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

  if (parsed.data.isDefault) {
    await supabase
      .from("addresses")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .neq("id", id)
      .eq("is_default", true);
  }

  const { data, error } = await supabase
    .from("addresses")
    .update({
      label: parsed.data.label,
      address: parsed.data.address,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      notes: parsed.data.notes || null,
      is_default: parsed.data.isDefault,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Gagal memperbarui alamat.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/cart/checkout");
  revalidatePath("/");

  return {
    success: true,
    message: "Alamat berhasil diperbarui.",
    data,
  };
}

export async function setDefaultAddressAction(
  id: string
): Promise<AddressActionResult> {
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

  // Unset all existing defaults for this user first
  await supabase
    .from("addresses")
    .update({ is_default: false })
    .eq("user_id", user.id)
    .eq("is_default", true);

  // Set strictly this address as primary
  const { error } = await supabase
    .from("addresses")
    .update({ is_default: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/cart/checkout");
  revalidatePath("/");

  return {
    success: true,
    message: "Alamat Utama berhasil diganti.",
  };
}

export async function deleteAddressAction(
  id: string
): Promise<AddressActionResult> {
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
    .from("addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/cart/checkout");
  revalidatePath("/");

  return {
    success: true,
    message: "Alamat berhasil dihapus.",
  };
}

