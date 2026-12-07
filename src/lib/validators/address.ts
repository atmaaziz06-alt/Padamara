import { z } from "zod";

export const addressSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, "Label alamat minimal 2 karakter (mis. Kos, Kampus, Rumah).")
    .max(60, "Label alamat maksimal 60 karakter."),
  address: z
    .string()
    .trim()
    .min(6, "Alamat belum terdeteksi atau terlalu singkat.")
    .max(400, "Alamat maksimal 400 karakter."),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  notes: z
    .string()
    .trim()
    .max(200, "Patokan / catatan maksimal 200 karakter.")
    .optional()
    .nullable(),
  isDefault: z.boolean().default(false),
});

export type AddressInput = z.infer<typeof addressSchema>;

