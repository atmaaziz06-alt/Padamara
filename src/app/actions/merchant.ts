"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  menuCategorySchema,
  menuItemSchema,
  merchantProfileSchema,
} from "@/lib/validators/merchant";

export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

async function uploadMerchantStorageImage(
  bucket: "menu-images" | "merchant-images",
  ownerId: string,
  file: File,
  prefix: string
): Promise<{ url?: string; error?: string }> {
  if (!ALLOWED_MIME.has(file.type)) {
    return { error: "Format gambar harus JPG, PNG, atau WebP." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  const supabase = await createServerSupabaseClient();
  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const path = `${ownerId}/${prefix}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return { error: `Gagal mengunggah gambar: ${uploadError.message}` };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  return { url: publicUrl };
}

async function getVerifiedMerchantContext() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Silakan masuk sebagai Mitra Toko terlebih dahulu." };
  }

  const { data: merchant } = await supabase
    .from("merchants")
    .select("*")
    .eq("owner_id", user.id)
    .single();

  if (!merchant) {
    return { error: "Data toko tidak ditemukan." };
  }

  return { supabase, user, merchant };
}

export async function createMenuItemAction(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };
  if (!ctx.merchant.is_verified) {
    return {
      success: false,
      error: "Toko Anda harus diverifikasi admin sebelum menambah produk.",
    };
  }

  const parsed = menuItemSchema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || null,
    price: formData.get("price"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl") || null,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data produk tidak valid.",
    };
  }

  let finalImageUrl = parsed.data.imageUrl || null;
  const imageFile = formData.get("imageFile");
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadMerchantStorageImage(
      "menu-images",
      ctx.user.id,
      imageFile,
      "produk"
    );
    if (uploaded.error) return { success: false, error: uploaded.error };
    finalImageUrl = uploaded.url ?? finalImageUrl;
  }

  const { data, error } = await ctx.supabase
    .from("menu_items")
    .insert({
      merchant_id: ctx.merchant.id,
      category_id: parsed.data.categoryId || null,
      name: parsed.data.name,
      price: parsed.data.price,
      description: parsed.data.description,
      image_url: finalImageUrl,
      is_available: true,
      approval_status: "pending",
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      success: false,
      error: error?.message ?? "Gagal menambahkan produk.",
    };
  }

  revalidatePath("/merchant/menu");
  revalidatePath("/merchant");
  revalidatePath("/admin/approvals");

  return {
    success: true,
    message:
      "Produk berhasil ditambahkan dan dikirim ke antrean persetujuan admin.",
    data: { id: data.id },
  };
}

export async function updateMenuItemAction(
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const itemId = String(formData.get("id") ?? "");
  if (!itemId) {
    return { success: false, error: "ID produk tidak ditemukan." };
  }

  const parsed = menuItemSchema.safeParse({
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || null,
    price: formData.get("price"),
    description: formData.get("description"),
    imageUrl: formData.get("imageUrl") || null,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data produk tidak valid.",
    };
  }

  let finalImageUrl = parsed.data.imageUrl || null;
  const imageFile = formData.get("imageFile");
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadMerchantStorageImage(
      "menu-images",
      ctx.user.id,
      imageFile,
      "produk"
    );
    if (uploaded.error) return { success: false, error: uploaded.error };
    finalImageUrl = uploaded.url ?? finalImageUrl;
  }

  const { error } = await ctx.supabase
    .from("menu_items")
    .update({
      category_id: parsed.data.categoryId || null,
      name: parsed.data.name,
      price: parsed.data.price,
      description: parsed.data.description,
      image_url: finalImageUrl,
    })
    .eq("id", itemId)
    .eq("merchant_id", ctx.merchant.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/merchant/menu");
  revalidatePath("/merchant");
  revalidatePath("/admin/approvals");

  return {
    success: true,
    message:
      "Perubahan produk disimpan. Jika nama, harga, deskripsi, atau foto berubah, produk akan ditinjau ulang admin.",
  };
}

export async function deleteMenuItemAction(
  itemId: string
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { error } = await ctx.supabase
    .from("menu_items")
    .delete()
    .eq("id", itemId)
    .eq("merchant_id", ctx.merchant.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/merchant/menu");
  revalidatePath("/merchant");
  revalidatePath("/admin/approvals");

  return { success: true, message: "Produk berhasil dihapus." };
}

export async function toggleMenuAvailabilityAction(
  itemId: string,
  isAvailable: boolean
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { error } = await ctx.supabase
    .from("menu_items")
    .update({ is_available: isAvailable })
    .eq("id", itemId)
    .eq("merchant_id", ctx.merchant.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/merchant/menu");
  return {
    success: true,
    message: isAvailable
      ? "Stok produk diaktifkan."
      : "Produk ditandai habis sementara.",
  };
}

export async function createMenuCategoryAction(
  name: string
): Promise<ActionResult<{ id: string; name: string }>> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const parsed = menuCategorySchema.safeParse({ name });
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Nama kategori tidak valid.",
    };
  }

  const { data, error } = await ctx.supabase
    .from("menu_categories")
    .insert({
      merchant_id: ctx.merchant.id,
      name: parsed.data.name,
    })
    .select("id, name")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Gagal menambah kategori." };
  }

  revalidatePath("/merchant/menu");
  return {
    success: true,
    message: `Kategori "${data.name}" ditambahkan.`,
    data,
  };
}

export async function updateMerchantProfileAction(
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const parsed = merchantProfileSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    address: formData.get("address"),
    description: formData.get("description"),
    isOpen: formData.get("isOpen") === "true",
    coverUrl: formData.get("coverUrl") || null,
    logoUrl: formData.get("logoUrl") || null,
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Data profil toko tidak valid.",
    };
  }

  let finalCoverUrl = parsed.data.coverUrl ?? ctx.merchant.cover_url;
  let finalLogoUrl = parsed.data.logoUrl ?? ctx.merchant.logo_url;

  const coverFile = formData.get("coverFile");
  if (coverFile instanceof File && coverFile.size > 0) {
    const uploaded = await uploadMerchantStorageImage(
      "merchant-images",
      ctx.user.id,
      coverFile,
      "cover"
    );
    if (uploaded.error) return { success: false, error: uploaded.error };
    finalCoverUrl = uploaded.url ?? finalCoverUrl;
  }

  const logoFile = formData.get("logoFile");
  if (logoFile instanceof File && logoFile.size > 0) {
    const uploaded = await uploadMerchantStorageImage(
      "merchant-images",
      ctx.user.id,
      logoFile,
      "logo"
    );
    if (uploaded.error) return { success: false, error: uploaded.error };
    finalLogoUrl = uploaded.url ?? finalLogoUrl;
  }

  const openingHoursRaw = formData.get("openingHours");
  let openingHours = ctx.merchant.opening_hours;
  if (typeof openingHoursRaw === "string" && openingHoursRaw.trim()) {
    try {
      openingHours = JSON.parse(openingHoursRaw);
    } catch {
      return { success: false, error: "Format jam operasional tidak valid." };
    }
  }

  const { error } = await ctx.supabase
    .from("merchants")
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      address: parsed.data.address,
      description: parsed.data.description,
      is_open: parsed.data.isOpen ?? ctx.merchant.is_open,
      cover_url: finalCoverUrl,
      logo_url: finalLogoUrl,
      opening_hours: openingHours,
    })
    .eq("id", ctx.merchant.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/merchant", "layout");
  revalidatePath("/merchant/settings");
  revalidatePath("/");

  return {
    success: true,
    message: "Profil, deskripsi, dan foto toko berhasil diperbarui!",
  };
}

export async function toggleMerchantOpenAction(
  isOpen: boolean
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: "DEMO_MODE" };
  }

  const ctx = await getVerifiedMerchantContext();
  if ("error" in ctx) return { success: false, error: ctx.error };

  const { error } = await ctx.supabase
    .from("merchants")
    .update({ is_open: isOpen })
    .eq("id", ctx.merchant.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/merchant", "layout");
  revalidatePath("/");
  return {
    success: true,
    message: isOpen ? "Toko kini berstatus Buka." : "Toko kini berstatus Tutup.",
  };
}

