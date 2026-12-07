import { z } from "zod";

const phoneSchema = z
  .string()
  .trim()
  .min(9, "Nomor HP minimal 9 digit.")
  .max(16, "Nomor HP maksimal 16 digit.")
  .regex(/^[0-9+()\-\s]+$/, "Format nomor HP tidak valid.");

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export const customerRegisterSchema = z
  .object({
    fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
    email: z.string().trim().email("Format email tidak valid."),
    phone: phoneSchema,
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf.")
      .regex(/[0-9]/, "Kata sandi harus mengandung angka."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export const MERCHANT_CATEGORY_OPTIONS = [
  { value: "sembako", label: "Sembako & Bahan Pokok" },
  { value: "mie-instan", label: "Mie Instan & Siap Masak" },
  { value: "minuman", label: "Minuman & Air Galon" },
  { value: "camilan", label: "Camilan & Snack Warung" },
  { value: "kopi-teh", label: "Kopi Sachet, Teh & Susu" },
  { value: "sabun-mandi", label: "Sabun & Perawatan Diri" },
  { value: "dapur-bumbu", label: "Bumbu Dapur & Saus" },
  { value: "kebersihan", label: "Deterjen & Kebersihan Kos" },
  { value: "roti-sarapan", label: "Roti & Sarapan" },
  { value: "alat-tulis", label: "ATK & Kebutuhan Mahasiswa" },
] as const;

export const merchantRegisterSchema = z
  .object({
    ownerName: z.string().trim().min(3, "Nama pemilik minimal 3 karakter."),
    email: z.string().trim().email("Format email tidak valid."),
    phone: phoneSchema,
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf.")
      .regex(/[0-9]/, "Kata sandi harus mengandung angka."),
    confirmPassword: z.string(),
    storeName: z.string().trim().min(3, "Nama toko minimal 3 karakter."),
    storeCategory: z.string().trim().min(2, "Pilih kategori toko."),
    storeAddress: z
      .string()
      .trim()
      .min(10, "Alamat toko minimal 10 karakter agar mudah ditemukan driver."),
    storeDescription: z
      .string()
      .trim()
      .min(10, "Deskripsi toko minimal 10 karakter.")
      .max(300, "Deskripsi toko maksimal 300 karakter."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export const driverRegisterSchema = z
  .object({
    fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter."),
    email: z.string().trim().email("Format email tidak valid."),
    phone: phoneSchema,
    studentId: z
      .string()
      .trim()
      .min(5, "NIM / nomor induk mahasiswa minimal 5 karakter.")
      .max(30, "NIM maksimal 30 karakter."),
    university: z.string().trim().min(3, "Nama universitas minimal 3 karakter."),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter.")
      .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf.")
      .regex(/[0-9]/, "Kata sandi harus mengandung angka."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type MerchantRegisterInput = z.infer<typeof merchantRegisterSchema>;
export type DriverRegisterInput = z.infer<typeof driverRegisterSchema>;

