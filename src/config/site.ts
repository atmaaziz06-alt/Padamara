export const SITE_CONFIG = {
  name: "PADAMARA",
  shortName: "PADAMARA",
  tagline: "Antar Makanan Kampus, Hangat Sampai Tujuan.",
  description:
    "Platform pesan-antar makanan kampus yang menghubungkan kantin dan UMKM sekitar kampus dengan mahasiswa melalui driver mahasiswa terverifikasi.",
  currency: "IDR",
  locale: "id-ID",
  timezone: "Asia/Jakarta",
  supportWhatsApp: "6281234567890",
  supportEmail: "halo@padamara.id",
  campusName: "Kampus Utama Padamara",
  defaultMapCenter: {
    lat: -6.3606,
    lng: 106.8272,
    zoom: 15,
    label: "Area Kampus & Sekitarnya",
  },
  defaultFees: {
    baseDeliveryFee: 5000,
    perKmFee: 2000,
    serviceFee: 1500,
    commissionPercent: 10,
  },
  themeColor: "#1E2E20",
  backgroundColor: "#EFECE6",
} as const;

export type UserRole = "customer" | "merchant" | "driver" | "admin";

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Pelanggan",
  merchant: "Mitra Toko",
  driver: "Driver Mahasiswa",
  admin: "Admin",
};

