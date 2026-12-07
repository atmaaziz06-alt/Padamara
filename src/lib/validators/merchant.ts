import { z } from "zod";

export const menuItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama produk minimal 2 karakter.")
    .max(120, "Nama produk maksimal 120 karakter."),
  categoryId: z.string().trim().optional().nullable(),
  price: z.coerce
    .number({ invalid_type_error: "Harga harus berupa angka." })
    .int("Harga harus bilangan bulat Rupiah.")
    .min(500, "Harga minimal Rp 500.")
    .max(10_000_000, "Harga maksimal Rp 10.000.000."),
  description: z
    .string()
    .trim()
    .min(5, "Deskripsi produk minimal 5 karakter.")
    .max(500, "Deskripsi produk maksimal 500 karakter."),
  imageUrl: z.string().trim().optional().nullable(),
});

export const menuCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter.")
    .max(60, "Nama kategori maksimal 60 karakter."),
});

export const merchantProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama toko minimal 3 karakter.")
    .max(120, "Nama toko maksimal 120 karakter."),
  category: z.string().trim().min(2, "Pilih kategori toko."),
  address: z
    .string()
    .trim()
    .min(8, "Alamat toko minimal 8 karakter.")
    .max(300, "Alamat toko maksimal 300 karakter."),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi toko minimal 10 karakter.")
    .max(500, "Deskripsi toko maksimal 500 karakter."),
  isOpen: z.boolean().optional(),
  coverUrl: z.string().trim().optional().nullable(),
  logoUrl: z.string().trim().optional().nullable(),
});

export const rejectionReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(10, "Alasan penolakan wajib diisi minimal 10 karakter.")
    .max(400, "Alasan penolakan maksimal 400 karakter."),
});

export type MenuItemFormValues = z.infer<typeof menuItemSchema>;
export type MerchantProfileFormValues = z.infer<typeof merchantProfileSchema>;

