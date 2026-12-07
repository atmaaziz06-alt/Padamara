"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  DEMO_SESSION_COOKIE,
  parseDemoSession,
  serializeDemoSession,
} from "@/lib/demo-auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const profileIdentitySchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username tidak boleh kosong.")
    .min(3, "Username minimal 3 karakter.")
    .max(30, "Username maksimal 30 karakter.")
    .regex(
      /^[a-zA-Z0-9_.]+$/,
      "Username hanya boleh huruf, angka, titik (.), atau garis bawah (_)."
    ),
  fullName: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(80, "Nama lengkap maksimal 80 karakter."),
  avatarUrl: z
    .string()
    .trim()
    .min(1, "Foto profil wajib diisi dan tidak boleh kosong."),
});

const customerSettingsSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(9, "Nomor WhatsApp / HP minimal 9 digit.")
    .max(16, "Nomor WhatsApp / HP maksimal 16 digit.")
    .regex(/^[0-9+()\-\s]+$/, "Format nomor HP tidak valid."),
  notifyOrderUpdates: z.boolean(),
  notifyPromos: z.boolean(),
});

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export interface ProfileActionResult {
  success: boolean;
  error?: string;
  message?: string;
  avatarUrl?: string;
  username?: string;
}

export async function updateCustomerIdentityAction(
  formData: FormData
): Promise<ProfileActionResult> {
  const rawUsername = String(formData.get("username") ?? "");
  const rawFullName = String(formData.get("fullName") ?? "");
  const rawAvatarUrl = String(formData.get("avatarUrl") ?? "");
  const avatarFile = formData.get("avatarFile");

  const hasFile = avatarFile instanceof File && avatarFile.size > 0;

  if (!rawUsername.trim()) {
    return {
      success: false,
      error: "Username tidak boleh kosong.",
    };
  }

  if (!hasFile && !rawAvatarUrl.trim()) {
    return {
      success: false,
      error: "Foto profil tidak boleh kosong. Pilih atau unggah foto profil.",
    };
  }

  if (hasFile) {
    if (!ALLOWED_MIME.has(avatarFile.type)) {
      return {
        success: false,
        error: "Format foto profil harus JPG, PNG, atau WebP.",
      };
    }
    if (avatarFile.size > MAX_AVATAR_BYTES) {
      return {
        success: false,
        error: "Ukuran foto profil maksimal 5 MB.",
      };
    }
  }

  const parsed = profileIdentitySchema.safeParse({
    username: rawUsername,
    fullName: rawFullName,
    avatarUrl: hasFile ? "pending-upload" : rawAvatarUrl,
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.errors[0]?.message ??
        "Username dan foto profil wajib diisi dengan benar.",
    };
  }

  // Demo cookie session mode
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demo = parseDemoSession(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
    if (!demo || demo.role !== "customer") {
      return {
        success: false,
        error: "Silakan masuk sebagai Pelanggan terlebih dahulu.",
      };
    }

    // Keep cookie compact: store URL avatars in cookie, return client DataURL if custom uploaded
    const safeCookieAvatar = rawAvatarUrl.startsWith("http")
      ? rawAvatarUrl
      : demo.avatarUrl;

    const updatedDemo = {
      ...demo,
      username: parsed.data.username,
      fullName: parsed.data.fullName,
      avatarUrl: safeCookieAvatar,
    };

    cookieStore.set(DEMO_SESSION_COOKIE, serializeDemoSession(updatedDemo), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    revalidatePath("/profile");
    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Foto profil dan username berhasil diperbarui!",
      username: parsed.data.username,
      avatarUrl: rawAvatarUrl || safeCookieAvatar,
    };
  }

  // Live Supabase mode
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "Silakan masuk sebagai Pelanggan terlebih dahulu.",
    };
  }

  let finalAvatarUrl = rawAvatarUrl.trim();

  if (hasFile) {
    const ext =
      avatarFile.type === "image/png"
        ? "png"
        : avatarFile.type === "image/webp"
          ? "webp"
          : "jpg";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const buffer = Buffer.from(await avatarFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, buffer, {
        contentType: avatarFile.type,
        upsert: true,
      });

    if (uploadError) {
      return {
        success: false,
        error: `Gagal mengunggah foto profil: ${uploadError.message}`,
      };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(path);
    finalAvatarUrl = publicUrl;
  }

  if (!finalAvatarUrl) {
    return {
      success: false,
      error: "Foto profil tidak boleh kosong.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      username: parsed.data.username,
      full_name: parsed.data.fullName,
      avatar_url: finalAvatarUrl,
    })
    .eq("id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/", "layout");

  return {
    success: true,
    message: "Foto profil dan username berhasil diperbarui!",
    username: parsed.data.username,
    avatarUrl: finalAvatarUrl,
  };
}

export async function updateCustomerSettingsAction(input: {
  phone: string;
  notifyOrderUpdates: boolean;
  notifyPromos: boolean;
}): Promise<ProfileActionResult> {
  const parsed = customerSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Pengaturan tidak valid.",
    };
  }

  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demo = parseDemoSession(cookieStore.get(DEMO_SESSION_COOKIE)?.value);
    if (!demo || demo.role !== "customer") {
      return { success: false, error: "Silakan masuk terlebih dahulu." };
    }

    cookieStore.set(
      DEMO_SESSION_COOKIE,
      serializeDemoSession({
        ...demo,
        phone: parsed.data.phone,
        notifyOrderUpdates: parsed.data.notifyOrderUpdates,
        notifyPromos: parsed.data.notifyPromos,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );

    revalidatePath("/profile");
    return {
      success: true,
      message: "Pengaturan akun & notifikasi berhasil disimpan.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Silakan masuk terlebih dahulu." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      phone: parsed.data.phone,
      notify_order_updates: parsed.data.notifyOrderUpdates,
      notify_promos: parsed.data.notifyPromos,
    })
    .eq("id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/profile");
  return {
    success: true,
    message: "Pengaturan akun & notifikasi berhasil disimpan.",
  };
}

