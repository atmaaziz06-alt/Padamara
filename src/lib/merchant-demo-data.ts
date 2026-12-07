import { MEDIA } from "@/config/media";
import type { ApprovalStatus } from "@/types/database.types";

export interface MerchantMenuItemDTO {
  id: string;
  merchant_id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
  approval_status: ApprovalStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface MerchantCategoryDTO {
  id: string;
  name: string;
}

export interface OpeningDaySchedule {
  open: string;
  close: string;
  closed: boolean;
}

export type OpeningHoursMap = Record<
  "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday",
  OpeningDaySchedule
>;

export interface MerchantProfileDTO {
  id: string;
  name: string;
  slug: string;
  category: string;
  address: string;
  description: string;
  cover_url: string | null;
  logo_url: string | null;
  is_open: boolean;
  is_verified: boolean;
  opening_hours: OpeningHoursMap;
}

export const DEFAULT_OPENING_HOURS: OpeningHoursMap = {
  monday: { open: "07:00", close: "21:00", closed: false },
  tuesday: { open: "07:00", close: "21:00", closed: false },
  wednesday: { open: "07:00", close: "21:00", closed: false },
  thursday: { open: "07:00", close: "21:00", closed: false },
  friday: { open: "07:00", close: "21:00", closed: false },
  saturday: { open: "08:00", close: "21:00", closed: false },
  sunday: { open: "08:00", close: "20:00", closed: false },
};

export const DEMO_MERCHANT_PROFILE: MerchantProfileDTO = {
  id: "demo-merchant-1",
  name: "Toko Kelontong Padamara",
  slug: "toko-kelontong-padamara",
  category: "sembako",
  address: "Jl. Kampus Pusat Blok A No. 2, Area Gerbang Utama",
  description:
    "Toko kelontong lengkap sekitar kampus yang menyediakan beras pulen, minyak goreng, telur segar, mie instan, minuman dingin, snack warung, dan kebutuhan harian mahasiswa dengan harga bersahabat.",
  cover_url: MEDIA.merchants.kelontongPadamara.cover.src,
  logo_url: MEDIA.merchants.kelontongPadamara.logo.src,
  is_open: true,
  is_verified: true,
  opening_hours: DEFAULT_OPENING_HOURS,
};

export const DEMO_MERCHANT_CATEGORIES: MerchantCategoryDTO[] = [
  { id: "cat-sembako", name: "Sembako Utama" },
  { id: "cat-minuman", name: "Minuman & Susu" },
  { id: "cat-snack", name: "Mie & Camilan" },
  { id: "cat-kos", name: "Sabun & Kebersihan" },
];

export const DEMO_MERCHANT_PRODUCTS: MerchantMenuItemDTO[] = [
  {
    id: "prod-1",
    merchant_id: "demo-merchant-1",
    category_id: "cat-sembako",
    name: "Beras Pulen Premium 5 kg",
    description:
      "Beras putih pulen bersih tanpa pemutih, kemasan karung 5 kg cocok untuk stok kos.",
    price: 74000,
    image_url: MEDIA.menu["beras-premium-5kg"].src,
    is_available: true,
    approval_status: "approved",
    rejection_reason: null,
    reviewed_at: "2026-12-06T08:00:00Z",
    created_at: "2026-12-05T08:00:00Z",
  },
  {
    id: "prod-2",
    merchant_id: "demo-merchant-1",
    category_id: "cat-sembako",
    name: "Minyak Goreng Pouch 1 Liter",
    description: "Minyak goreng kelapa sawit jernih 2x penyaringan kemasan 1 liter.",
    price: 18500,
    image_url: MEDIA.menu["minyak-goreng-1l"].src,
    is_available: true,
    approval_status: "approved",
    rejection_reason: null,
    reviewed_at: "2026-12-06T08:15:00Z",
    created_at: "2026-12-05T08:15:00Z",
  },
  {
    id: "prod-3",
    merchant_id: "demo-merchant-1",
    category_id: "cat-sembako",
    name: "Telur Ayam Negeri Segar 1 kg",
    description: "Telur ayam negeri pilihan segar isi 15–16 butir per kilogram.",
    price: 29000,
    image_url: MEDIA.menu["telur-ayam-1kg"].src,
    is_available: true,
    approval_status: "approved",
    rejection_reason: null,
    reviewed_at: "2026-12-06T08:30:00Z",
    created_at: "2026-12-05T08:30:00Z",
  },
  {
    id: "prod-4",
    merchant_id: "demo-merchant-1",
    category_id: "cat-snack",
    name: "Paket Mie Instan Goreng (5 pcs)",
    description: "Paket hemat 5 bungkus mie instan goreng favorit mahasiswa.",
    price: 17500,
    image_url: MEDIA.menu["mie-instan-goreng-5pcs"].src,
    is_available: true,
    approval_status: "approved",
    rejection_reason: null,
    reviewed_at: "2026-12-06T09:00:00Z",
    created_at: "2026-12-05T09:00:00Z",
  },
  {
    id: "prod-5",
    merchant_id: "demo-merchant-1",
    category_id: "cat-minuman",
    name: "Susu UHT Full Cream 1 Liter",
    description: "Susu UHT segar kemasan 1 liter, cocok diminum dingin atau campuran kopi.",
    price: 19500,
    image_url: MEDIA.menu["susu-uht-1l"].src,
    is_available: true,
    approval_status: "pending",
    rejection_reason: null,
    reviewed_at: null,
    created_at: "2026-12-07T02:00:00Z",
  },
  {
    id: "prod-6",
    merchant_id: "demo-merchant-1",
    category_id: "cat-kos",
    name: "Sabun Mandi Cair Refill 450ml",
    description: "Sabun mandi cair lembut dengan aroma alami menyegarkan.",
    price: 24500,
    image_url: MEDIA.menu["sabun-mandi-cair"].src,
    is_available: false,
    approval_status: "rejected",
    rejection_reason:
      "Mohon cantumkan merek/varian aroma yang jelas pada nama atau deskripsi produk.",
    reviewed_at: "2026-12-06T14:20:00Z",
    created_at: "2026-12-06T10:00:00Z",
  },
];

export const PRODUCT_PHOTO_PRESETS = [
  { label: "Beras 5kg", src: MEDIA.menu["beras-premium-5kg"].src },
  { label: "Minyak Goreng", src: MEDIA.menu["minyak-goreng-1l"].src },
  { label: "Telur Ayam", src: MEDIA.menu["telur-ayam-1kg"].src },
  { label: "Gula Pasir", src: MEDIA.menu["gula-pasir-1kg"].src },
  { label: "Mie Instan", src: MEDIA.menu["mie-instan-goreng-5pcs"].src },
  { label: "Susu UHT", src: MEDIA.menu["susu-uht-1l"].src },
  { label: "Kopi Sachet", src: MEDIA.menu["kopi-sachet-renceng"].src },
  { label: "Snack Keripik", src: MEDIA.menu["keripik-kentang-rumput-laut"].src },
  { label: "Sabun Mandi", src: MEDIA.menu["sabun-mandi-cair"].src },
  { label: "Deterjen Cair", src: MEDIA.menu["deterjen-cair-750ml"].src },
  { label: "Roti Tawar", src: MEDIA.menu["roti-tawar-gandum"].src },
  { label: "ATK Kampus", src: MEDIA.menu["paket-atk-mahasiswa"].src },
] as const;

export const STORE_COVER_PRESETS = [
  { label: "Rak Kelontong Utama", src: MEDIA.merchants.kelontongPadamara.cover.src },
  { label: "Warung Sembako", src: MEDIA.merchants.warungSembakoBerkah.cover.src },
  { label: "Kios Harian", src: MEDIA.merchants.kiosHarianKampus.cover.src },
  { label: "Minimart Kampus", src: MEDIA.merchants.minimartAsrama.cover.src },
  { label: "Toko Murah Jaya", src: MEDIA.merchants.tokoMurahJaya.cover.src },
  { label: "Kelontong Segar", src: MEDIA.merchants.warungSegarHarian.cover.src },
] as const;

export const STORE_LOGO_PRESETS = [
  { label: "Keranjang Belanja", src: MEDIA.merchants.kelontongPadamara.logo.src },
  { label: "Sembako & Beras", src: MEDIA.merchants.warungSembakoBerkah.logo.src },
  { label: "Snack & Kios", src: MEDIA.merchants.kiosHarianKampus.logo.src },
  { label: "Bumbu & Dapur", src: MEDIA.merchants.tokoMurahJaya.logo.src },
  { label: "Perawatan Diri", src: MEDIA.merchants.minimartAsrama.logo.src },
  { label: "Kopi & Seduhan", src: MEDIA.merchants.tokoKopiDapur.logo.src },
] as const;

export const DEMO_STORAGE_KEYS = {
  profile: "padamara_demo_merchant_profile_v1",
  products: "padamara_demo_merchant_products_v1",
  categories: "padamara_demo_merchant_categories_v1",
} as const;

