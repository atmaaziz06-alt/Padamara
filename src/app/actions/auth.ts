"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MEDIA } from "@/config/media";
import { ROLE_LABELS, SITE_CONFIG } from "@/config/site";
import {
  DEMO_SESSION_COOKIE,
  findBuiltinDemoAccount,
  serializeDemoSession,
} from "@/lib/demo-auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import {
  getSupabaseServiceRoleKey,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  customerRegisterSchema,
  driverRegisterSchema,
  loginSchema,
  merchantRegisterSchema,
} from "@/lib/validators/auth";
import { slugify } from "@/lib/utils";
import type { UserRole } from "@/types/database.types";

export interface AuthActionResult {
  error?: string;
  fieldErrors?: Record<string, string>;
  successMessage?: string;
}

const ROLE_HOME: Record<UserRole, string> = {
  customer: "/",
  merchant: "/merchant",
  driver: "/driver",
  admin: "/admin",
};

const MAX_KTM_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau kata sandi salah. Silakan periksa kembali.";
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.";
  }
  if (lower.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Silakan cek kotak masuk email Anda.";
  }
  return message;
}

function getSafeRedirectPath(
  nextPath: string | null | undefined,
  role: UserRole
): string {
  if (!nextPath || !nextPath.startsWith("/") || nextPath.startsWith("//")) {
    return ROLE_HOME[role];
  }
  if (role === "merchant" && nextPath.startsWith("/merchant")) return nextPath;
  if (role === "driver" && nextPath.startsWith("/driver")) return nextPath;
  if (role === "admin" && nextPath.startsWith("/admin")) return nextPath;
  if (
    role === "customer" &&
    !nextPath.startsWith("/merchant") &&
    !nextPath.startsWith("/driver") &&
    !nextPath.startsWith("/admin")
  ) {
    return nextPath;
  }
  return ROLE_HOME[role];
}

function makeCleanUsername(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean.length >= 3 ? clean.slice(0, 24) : `user_${Date.now().toString().slice(-4)}`;
}

async function setDemoCookie(payload: Parameters<typeof serializeDemoSession>[0]) {
  const cookieStore = await cookies();
  cookieStore.set(DEMO_SESSION_COOKIE, serializeDemoSession(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function loginWithRoleAction(
  expectedRole: UserRole,
  input: { email: string; password: string; next?: string }
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse({
    email: input.email,
    password: input.password,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.errors.forEach((err) => {
      const key = String(err.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = err.message;
    });
    return { error: "Periksa kembali data yang Anda masukkan.", fieldErrors };
  }

  // Local Demo Auth Mode when Supabase env is not yet configured
  if (!isSupabaseConfigured()) {
    const account = findBuiltinDemoAccount(
      parsed.data.email,
      parsed.data.password
    );
    if (!account) {
      return {
        error:
          "Email atau kata sandi salah. (Contoh demo pelanggan: nadia@mahasiswa.id / Padamara123!)",
      };
    }
    if (account.role !== expectedRole) {
      return {
        error: `Akun ini tidak terdaftar sebagai ${ROLE_LABELS[expectedRole]}`,
      };
    }

    await setDemoCookie(account);
    revalidatePath("/", "layout");
    redirect(getSafeRedirectPath(input.next, expectedRole));
  }

  const supabase = await createServerSupabaseClient();
  let authData;
  let authError;
  try {
    const result = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    authData = result.data;
    authError = result.error;
  } catch {
    const demoAccount = findBuiltinDemoAccount(
      parsed.data.email,
      parsed.data.password
    );
    if (demoAccount?.role === expectedRole) {
      await setDemoCookie(demoAccount);
      revalidatePath("/", "layout");
      redirect(getSafeRedirectPath(input.next, expectedRole));
    }
    return {
      error:
        "Supabase belum dapat dijangkau. Gunakan akun demo bawaan untuk sementara.",
    };
  }

  if (authError || !authData.user) {
    const error = authError;
    const errorMessage = error?.message?.toLowerCase() ?? "";
    const isNetworkError =
      errorMessage.includes("fetch failed") ||
      errorMessage.includes("failed to fetch") ||
      errorMessage.includes("network") ||
      errorMessage.includes("name not resolved") ||
      errorMessage.includes("connection") ||
      !error;

    if (isNetworkError) {
      const demoAccount = findBuiltinDemoAccount(
        parsed.data.email,
        parsed.data.password
      );
      if (demoAccount?.role === expectedRole) {
        await setDemoCookie(demoAccount);
        revalidatePath("/", "layout");
        redirect(getSafeRedirectPath(input.next, expectedRole));
      }
    }

    return {
      error: mapSupabaseAuthError(
        error?.message ?? "Gagal masuk. Coba lagi beberapa saat."
      ),
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return { error: "Profil akun tidak ditemukan. Hubungi admin PADAMARA." };
  }

  if (profile.is_suspended) {
    await supabase.auth.signOut();
    return {
      error:
        "Akun Anda sedang ditangguhkan oleh admin. Hubungi dukungan PADAMARA.",
    };
  }

  if (profile.role !== expectedRole) {
    await supabase.auth.signOut();
    return {
      error: `Akun ini tidak terdaftar sebagai ${ROLE_LABELS[expectedRole]}`,
    };
  }

  revalidatePath("/", "layout");
  redirect(getSafeRedirectPath(input.next, expectedRole));
}

export async function registerCustomerAction(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthActionResult> {
  const parsed = customerRegisterSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.errors.forEach((err) => {
      const key = String(err.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = err.message;
    });
    return { error: "Periksa kembali formulir pendaftaran.", fieldErrors };
  }

  const defaultUsername = makeCleanUsername(parsed.data.fullName);
  const defaultAvatar = MEDIA.avatars.customer1.src;

  if (!isSupabaseConfigured()) {
    await setDemoCookie({
      userId: `cust-${Date.now()}`,
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      username: defaultUsername,
      phone: parsed.data.phone,
      avatarUrl: defaultAvatar,
      role: "customer",
      notifyOrderUpdates: true,
      notifyPromos: true,
    });
    revalidatePath("/", "layout");
    redirect("/");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        avatar_url: defaultAvatar,
      },
    },
  });

  if (error || !data.user) {
    return {
      error: mapSupabaseAuthError(error?.message ?? "Pendaftaran gagal."),
    };
  }

  if (data.session) {
    await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        username: defaultUsername,
        phone: parsed.data.phone,
        avatar_url: defaultAvatar,
      })
      .eq("id", data.user.id);

    revalidatePath("/", "layout");
    redirect("/");
  }

  return {
    successMessage:
      "Akun pelanggan berhasil dibuat! Silakan cek email Anda untuk konfirmasi sebelum masuk.",
  };
}

export async function registerMerchantAction(input: {
  ownerName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  storeName: string;
  storeCategory: string;
  storeAddress: string;
  storeDescription: string;
}): Promise<AuthActionResult> {
  const parsed = merchantRegisterSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.errors.forEach((err) => {
      const key = String(err.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = err.message;
    });
    return { error: "Periksa kembali data pendaftaran mitra toko.", fieldErrors };
  }

  if (!isSupabaseConfigured() || !getSupabaseServiceRoleKey()) {
    await setDemoCookie({
      userId: `merch-${Date.now()}`,
      email: parsed.data.email,
      fullName: parsed.data.ownerName,
      username: makeCleanUsername(parsed.data.ownerName),
      phone: parsed.data.phone,
      avatarUrl: MEDIA.avatars.merchantOwner.src,
      role: "merchant",
      isVerified: false,
      storeName: parsed.data.storeName,
    });
    revalidatePath("/merchant", "layout");
    redirect("/merchant");
  }

  const admin = createAdminSupabaseClient();

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.data.ownerName,
        phone: parsed.data.phone,
      },
    });

  if (createError || !created.user) {
    return {
      error: mapSupabaseAuthError(
        createError?.message ?? "Gagal membuat akun mitra toko."
      ),
    };
  }

  const userId = created.user.id;

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: parsed.data.ownerName,
      username: makeCleanUsername(parsed.data.ownerName),
      phone: parsed.data.phone,
      avatar_url: MEDIA.avatars.merchantOwner.src,
      role: "merchant",
    })
    .eq("id", userId);

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Gagal menyimpan profil mitra toko." };
  }

  const baseSlug = slugify(parsed.data.storeName) || "toko-padamara";
  const uniqueSlug = `${baseSlug}-${userId.slice(0, 6)}`;

  const { error: merchantError } = await admin.from("merchants").insert({
    owner_id: userId,
    name: parsed.data.storeName,
    slug: uniqueSlug,
    category: parsed.data.storeCategory,
    address: parsed.data.storeAddress,
    description: parsed.data.storeDescription,
    lat: SITE_CONFIG.defaultMapCenter.lat,
    lng: SITE_CONFIG.defaultMapCenter.lng,
    is_open: false,
    is_verified: false,
  });

  if (merchantError) {
    await admin.auth.admin.deleteUser(userId);
    return { error: "Gagal menyimpan data toko. Silakan coba lagi." };
  }

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  revalidatePath("/merchant", "layout");
  redirect("/merchant");
}

export async function registerDriverAction(
  formData: FormData
): Promise<AuthActionResult> {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    studentId: String(formData.get("studentId") ?? ""),
    university: String(formData.get("university") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = driverRegisterSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    parsed.error.errors.forEach((err) => {
      const key = String(err.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = err.message;
    });
    return {
      error: "Periksa kembali data pendaftaran driver mahasiswa.",
      fieldErrors,
    };
  }

  const ktmFile = formData.get("ktmFile");
  if (!(ktmFile instanceof File) || ktmFile.size === 0) {
    return {
      error: "Foto KTM wajib diunggah untuk verifikasi driver mahasiswa.",
      fieldErrors: { ktmFile: "Unggah foto KTM Anda (JPG, PNG, atau WebP)." },
    };
  }

  if (!ALLOWED_IMAGE_MIME.has(ktmFile.type)) {
    return {
      error: "Format foto KTM harus JPG, PNG, atau WebP.",
      fieldErrors: { ktmFile: "Format tidak didukung. Gunakan JPG, PNG, atau WebP." },
    };
  }

  if (ktmFile.size > MAX_KTM_BYTES) {
    return {
      error: "Ukuran foto KTM maksimal 5 MB.",
      fieldErrors: { ktmFile: "Ukuran file melebihi batas 5 MB." },
    };
  }

  if (!isSupabaseConfigured() || !getSupabaseServiceRoleKey()) {
    await setDemoCookie({
      userId: `drv-${Date.now()}`,
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      username: makeCleanUsername(parsed.data.fullName),
      phone: parsed.data.phone,
      avatarUrl: MEDIA.drivers.driver1.src,
      role: "driver",
      isVerified: false,
      studentId: parsed.data.studentId,
      university: parsed.data.university,
    });
    revalidatePath("/driver", "layout");
    redirect("/driver");
  }

  const admin = createAdminSupabaseClient();

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
      },
    });

  if (createError || !created.user) {
    return {
      error: mapSupabaseAuthError(
        createError?.message ?? "Gagal membuat akun driver."
      ),
    };
  }

  const userId = created.user.id;
  const ext =
    ktmFile.type === "image/png"
      ? "png"
      : ktmFile.type === "image/webp"
        ? "webp"
        : "jpg";
  const storagePath = `${userId}/ktm-${Date.now()}.${ext}`;

  const buffer = Buffer.from(await ktmFile.arrayBuffer());
  const { error: uploadError } = await admin.storage
    .from("ktm")
    .upload(storagePath, buffer, {
      contentType: ktmFile.type,
      upsert: true,
    });

  if (uploadError) {
    await admin.auth.admin.deleteUser(userId);
    return {
      error:
        "Gagal mengunggah foto KTM ke penyimpanan privat. Pastikan bucket 'ktm' telah dibuat.",
    };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      username: makeCleanUsername(parsed.data.fullName),
      phone: parsed.data.phone,
      avatar_url: MEDIA.drivers.driver1.src,
      role: "driver",
    })
    .eq("id", userId);

  if (profileError) {
    await admin.storage.from("ktm").remove([storagePath]);
    await admin.auth.admin.deleteUser(userId);
    return { error: "Gagal menyimpan profil driver mahasiswa." };
  }

  const { error: driverError } = await admin.from("drivers").insert({
    id: userId,
    student_id: parsed.data.studentId,
    university: parsed.data.university,
    ktm_url: storagePath,
    is_verified: false,
    is_online: false,
  });

  if (driverError) {
    await admin.storage.from("ktm").remove([storagePath]);
    await admin.auth.admin.deleteUser(userId);
    return { error: "Gagal menyimpan data mahasiswa. Silakan coba lagi." };
  }

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  revalidatePath("/driver", "layout");
  redirect("/driver");
}

export async function logoutAction(redirectTo = "/login") {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_SESSION_COOKIE);

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect(redirectTo);
}
