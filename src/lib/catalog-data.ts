import { MEDIA } from "@/config/media";

export interface CatalogProductDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  category_name: string;
}

export interface CatalogMerchantDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  address: string;
  description: string;
  lat: number;
  lng: number;
  cover_url: string;
  logo_url: string;
  is_open: boolean;
  rating_avg: number;
  rating_count: number;
  products: CatalogProductDTO[];
}

export const DEMO_CATALOG_MERCHANTS: CatalogMerchantDTO[] = [
  {
    id: "50000000-0000-0000-0000-000000000001",
    slug: "toko-kelontong-padamara",
    name: "Toko Kelontong Padamara",
    category: "Sembako & Harian",
    address: "Jl. Kampus Pusat Blok A No. 2, Area Gerbang Utama",
    description:
      "Toko kelontong lengkap menyediakan beras pulen, minyak goreng, telur segar, mie instan, dan kebutuhan harian mahasiswa.",
    lat: -6.3602,
    lng: 106.827,
    cover_url: MEDIA.merchants.kelontongPadamara.cover.src,
    logo_url: MEDIA.merchants.kelontongPadamara.logo.src,
    is_open: true,
    rating_avg: 4.9,
    rating_count: 214,
    products: [
      {
        id: "prod-1",
        name: "Beras Pulen Premium 5 kg",
        description:
          "Beras putih pulen bersih tanpa pemutih, kemasan karung 5 kg.",
        price: 74000,
        image_url: MEDIA.menu["beras-premium-5kg"].src,
        category_name: "Sembako Utama",
      },
      {
        id: "prod-2",
        name: "Minyak Goreng Pouch 1 Liter",
        description: "Minyak goreng kelapa sawit jernih 2x penyaringan.",
        price: 18500,
        image_url: MEDIA.menu["minyak-goreng-1l"].src,
        category_name: "Sembako Utama",
      },
      {
        id: "prod-3",
        name: "Telur Ayam Negeri Segar 1 kg",
        description: "Telur ayam negeri pilihan segar isi 15–16 butir per kg.",
        price: 29000,
        image_url: MEDIA.menu["telur-ayam-1kg"].src,
        category_name: "Sembako Utama",
      },
      {
        id: "prod-4",
        name: "Gula Pasir Kristal Putih 1 kg",
        description: "Gula pasir tebu asli kemasan higienis 1 kg.",
        price: 17500,
        image_url: MEDIA.menu["gula-pasir-1kg"].src,
        category_name: "Sembako Utama",
      },
      {
        id: "prod-5",
        name: "Paket Mie Instan Goreng (5 pcs)",
        description: "Paket hemat 5 bungkus mie instan goreng favorit kos.",
        price: 17500,
        image_url: MEDIA.menu["mie-instan-goreng-5pcs"].src,
        category_name: "Mie & Camilan",
      },
      {
        id: "prod-6",
        name: "Air Mineral Botol 600ml (Isi 6)",
        description: "Paket 6 botol air mineral dingin segar untuk stok meja.",
        price: 21000,
        image_url: MEDIA.menu["air-mineral-600ml-pack"].src,
        category_name: "Minuman",
      },
    ],
  },
  {
    id: "50000000-0000-0000-0000-000000000002",
    slug: "warung-sembako-berkah",
    name: "Warung Sembako Berkah",
    category: "Sembako & Dapur",
    address: "Jl. Margonda Kampus No. 14",
    description:
      "Sembako harga grosir, minyak goreng 2 liter, air galon 19L, kecap, dan bumbu dapur lengkap.",
    lat: -6.3592,
    lng: 106.8285,
    cover_url: MEDIA.merchants.warungSembakoBerkah.cover.src,
    logo_url: MEDIA.merchants.warungSembakoBerkah.logo.src,
    is_open: true,
    rating_avg: 4.8,
    rating_count: 342,
    products: [
      {
        id: "prod-b1",
        name: "Minyak Goreng Kemasan 2 Liter",
        description: "Minyak goreng jernih kemasan pouch hemat 2 liter.",
        price: 36000,
        image_url: MEDIA.menu["minyak-goreng-2l"].src,
        category_name: "Sembako",
      },
      {
        id: "prod-b2",
        name: "Air Mineral Galon 19 Liter",
        description: "Tukar galon air mineral segar diantar langsung ke kos.",
        price: 22000,
        image_url: MEDIA.menu["air-galon-isi-ulang"].src,
        category_name: "Minuman & Galon",
      },
      {
        id: "prod-b3",
        name: "Kecap Manis Kedelai Hitam 275ml",
        description: "Kecap manis kental gurih dari kedelai hitam pilihan.",
        price: 16500,
        image_url: MEDIA.menu["kecap-manis-botol"].src,
        category_name: "Bumbu Dapur",
      },
    ],
  },
  {
    id: "50000000-0000-0000-0000-000000000003",
    slug: "kios-harian-kampus",
    name: "Kios Harian Kampus",
    category: "Snack & Minuman",
    address: "Gerbang Barat Kampus No. 7",
    description:
      "Snack warung, kopi sachet renceng, teh melati dingin, dan camilan teman belajar malam.",
    lat: -6.3635,
    lng: 106.823,
    cover_url: MEDIA.merchants.kiosHarianKampus.cover.src,
    logo_url: MEDIA.merchants.kiosHarianKampus.logo.src,
    is_open: true,
    rating_avg: 4.9,
    rating_count: 186,
    products: [
      {
        id: "prod-k1",
        name: "Kopi Susu Sachet (1 Renceng)",
        description: "10 sachet kopi susu gula aren praktis tinggal seduh.",
        price: 16000,
        image_url: MEDIA.menu["kopi-sachet-renceng"].src,
        category_name: "Kopi & Teh",
      },
      {
        id: "prod-k2",
        name: "Keripik Kentang Renyah 68g",
        description: "Keripik kentang rasa rumput laut teman nugas.",
        price: 11500,
        image_url: MEDIA.menu["keripik-kentang-rumput-laut"].src,
        category_name: "Camilan",
      },
      {
        id: "prod-k3",
        name: "Biskuit Cokelat Krim",
        description: "Biskuit renyah berlapis krim cokelat kemasan keluarga.",
        price: 12000,
        image_url: MEDIA.menu["biskuit-cokelat-krim"].src,
        category_name: "Camilan",
      },
    ],
  },
  {
    id: "50000000-0000-0000-0000-000000000004",
    slug: "toko-murah-jaya",
    name: "Toko Kelontong Murah Jaya",
    category: "Bumbu & Harian",
    address: "Teras Gerbang Timur No. 5",
    description:
      "Bumbu dapur lengkap, deterjen cair, dan kebutuhan rumah tangga kos dengan harga hemat.",
    lat: -6.3612,
    lng: 106.8278,
    cover_url: MEDIA.merchants.tokoMurahJaya.cover.src,
    logo_url: MEDIA.merchants.tokoMurahJaya.logo.src,
    is_open: true,
    rating_avg: 4.7,
    rating_count: 158,
    products: [
      {
        id: "prod-mj1",
        name: "Deterjen Cair Konsentrat 750ml",
        description: "Deterjen cair wangi tahan lama, lembut di tangan.",
        price: 21000,
        image_url: MEDIA.menu["deterjen-cair-750ml"].src,
        category_name: "Kebersihan",
      },
      {
        id: "prod-mj2",
        name: "Tisu Wajah 2 Ply (250 Lembar)",
        description: "Tisu wajah lembut non-parfum untuk kebutuhan kamar kos.",
        price: 13500,
        image_url: MEDIA.menu["tisu-wajah-lembut"].src,
        category_name: "Kebersihan",
      },
    ],
  },
  {
    id: "50000000-0000-0000-0000-000000000006",
    slug: "minimart-asrama",
    name: "Minimart Asrama Mahasiswa",
    category: "Alat Mandi & Kos",
    address: "Area Asrama Mahasiswa No. 3",
    description:
      "Sabun mandi, sampo, susu UHT 1 liter, dan perlengkapan alat tulis mahasiswa.",
    lat: -6.3648,
    lng: 106.8215,
    cover_url: MEDIA.merchants.minimartAsrama.cover.src,
    logo_url: MEDIA.merchants.minimartAsrama.logo.src,
    is_open: true,
    rating_avg: 4.8,
    rating_count: 95,
    products: [
      {
        id: "prod-ma1",
        name: "Sabun Mandi Cair Refill 450ml",
        description: "Sabun mandi cair lembut dengan aroma alami menyegarkan.",
        price: 24500,
        image_url: MEDIA.menu["sabun-mandi-cair"].src,
        category_name: "Alat Mandi",
      },
      {
        id: "prod-ma2",
        name: "Susu UHT Full Cream 1 Liter",
        description: "Susu UHT segar kemasan 1 liter untuk stok kulkas kos.",
        price: 19500,
        image_url: MEDIA.menu["susu-uht-1l"].src,
        category_name: "Minuman",
      },
      {
        id: "prod-ma3",
        name: "Buku Tulis Kampus + Pulpen Gel",
        description: "Paket 3 buku tulis garis + 2 pulpen gel tinta hitam.",
        price: 15000,
        image_url: MEDIA.menu["paket-atk-mahasiswa"].src,
        category_name: "ATK Kampus",
      },
    ],
  },
  {
    id: "50000000-0000-0000-0000-000000000005",
    slug: "kelontong-bu-ningsih",
    name: "Warung Kelontong Bu Ningsih",
    category: "Roti & Sarapan",
    address: "Kantin Timur Blok C",
    description:
      "Roti tawar lembut, selai cokelat kacang, teh celup melati, dan bahan sarapan pagi.",
    lat: -6.3588,
    lng: 106.8255,
    cover_url: MEDIA.merchants.kelontongBuNingsih.cover.src,
    logo_url: MEDIA.merchants.kelontongBuNingsih.logo.src,
    is_open: false,
    rating_avg: 4.9,
    rating_count: 74,
    products: [
      {
        id: "prod-bn1",
        name: "Roti Tawar Lembut Kemasan",
        description: "Roti tawar segar isi 10 lembar cocok untuk sarapan.",
        price: 15500,
        image_url: MEDIA.menu["roti-tawar-gandum"].src,
        category_name: "Sarapan",
      },
      {
        id: "prod-bn2",
        name: "Selai Cokelat Kacang Toples 200g",
        description: "Selai cokelat kacang kental untuk olesan roti tawar.",
        price: 22500,
        image_url: MEDIA.menu["selai-cokelat-kacang"].src,
        category_name: "Sarapan",
      },
    ],
  },
];

export function getDemoMerchantBySlug(slug: string): CatalogMerchantDTO | null {
  return DEMO_CATALOG_MERCHANTS.find((m) => m.slug === slug) ?? null;
}

