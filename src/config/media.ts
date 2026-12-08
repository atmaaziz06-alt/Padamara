/**
 * ============================================================================
 * PADAMARA CENTRALIZED MEDIA REGISTRY (TOKO KELONTONG & KEBUTUHAN HARIAN)
 * ============================================================================
 * Replace any `src` here with your own image URL or `/images/...` file path.
 * Everything in the app updates automatically.
 *
 * No component should hardcode an image URL outside this file.
 * ============================================================================
 */

export interface MediaItem {
  src: string;
  alt: string;
}

export interface MerchantMedia {
  cover: MediaItem;
  logo: MediaItem;
}

const unsplash = (id: string, width = 800): string =>
  `https://images.unsplash.com/${id}?w=${width}&q=80&auto=format&fit=crop`;

export const MEDIA = {
  brand: {
    logoFull: {
      src: "/brand/padamara-logo.png",
      alt: "Logo PADAMARA",
    },
    emblem: {
      src: "/brand/padamara-emblem.png",
      alt: "Emblem PADAMARA",
    },
    wordmark: {
      src: "/brand/padamara-wordmark.png",
      alt: "Wordmark PADAMARA",
    },
  },

  hero: {
    mainBanner: {
      src: unsplash("photo-1604719312566-8912e9227c6a", 1200),
      alt: "Rak toko kelontong lengkap berisi sembako dan kebutuhan harian kampus",
    },
    promoLunch: {
      src: unsplash("photo-1542838132-92c53300491e", 1200),
      alt: "Belanja hemat kebutuhan harian di toko kelontong sekitar kampus",
    },
    promoCoffee: {
      src: unsplash("photo-1578916171728-46686eac8d58", 1200),
      alt: "Minuman dingin, kopi sachet, dan camilan warung kelontong",
    },
  },

  categories: {
    sembako: {
      src: unsplash("photo-1586201375761-83865001e31c", 600),
      alt: "Kategori Sembako (Beras, Minyak, Gula, Telur)",
    },
    mieInstan: {
      src: unsplash("photo-1612929633738-8fe44f7ec841", 600),
      alt: "Kategori Mie Instan & Siap Masak",
    },
    minuman: {
      src: unsplash("photo-1551024709-8f23befc6f87", 600),
      alt: "Kategori Minuman Kemasan & Air Mineral",
    },
    camilan: {
      src: unsplash("photo-1621939514649-280e2ee25f60", 600),
      alt: "Kategori Camilan, Snack & Biskuit",
    },
    kopiTeh: {
      src: unsplash("photo-1559056199-641a0ac8b55e", 600),
      alt: "Kategori Kopi Sachet, Teh & Susu",
    },
    sabunMandi: {
      src: unsplash("photo-1556228720-195a672e8a03", 600),
      alt: "Kategori Sabun, Sampo & Perawatan Diri",
    },
    dapurBumbu: {
      src: unsplash("photo-1596040033229-a9821ebd058d", 600),
      alt: "Kategori Bumbu Dapur, Kecap & Saus",
    },
    kebersihan: {
      src: unsplash("photo-1583947215259-38e31be8751f", 600),
      alt: "Kategori Deterjen & Kebersihan Kos",
    },
    rotiSarapan: {
      src: unsplash("photo-1509440159596-0249088772ff", 600),
      alt: "Kategori Roti Tawar, Selai & Sarapan",
    },
    alatTulis: {
      src: unsplash("photo-1456735190827-d1262f71b8a3", 600),
      alt: "Kategori ATK & Kebutuhan Mahasiswa",
    },
  },

  merchants: {
    kelontongPadamara: {
      cover: {
        src: unsplash("photo-1604719312566-8912e9227c6a", 900),
        alt: "Toko Kelontong Padamara",
      },
      logo: {
        src: unsplash("photo-1542838132-92c53300491e", 300),
        alt: "Logo Toko Kelontong Padamara",
      },
    },
    warungSembakoBerkah: {
      cover: {
        src: unsplash("photo-1578916171728-46686eac8d58", 900),
        alt: "Warung Sembako Berkah",
      },
      logo: {
        src: unsplash("photo-1586201375761-83865001e31c", 300),
        alt: "Logo Warung Sembako Berkah",
      },
    },
    kiosHarianKampus: {
      cover: {
        src: unsplash("photo-1534723452862-4c874018d66d", 900),
        alt: "Kios Harian Kampus",
      },
      logo: {
        src: unsplash("photo-1621939514649-280e2ee25f60", 300),
        alt: "Logo Kios Harian Kampus",
      },
    },
    tokoMurahJaya: {
      cover: {
        src: unsplash("photo-1588964895597-cfccd6e2dbf9", 900),
        alt: "Toko Kelontong Murah Jaya",
      },
      logo: {
        src: unsplash("photo-1596040033229-a9821ebd058d", 300),
        alt: "Logo Toko Kelontong Murah Jaya",
      },
    },
    kelontongBuNingsih: {
      cover: {
        src: unsplash("photo-1542838132-92c53300491e", 900),
        alt: "Warung Kelontong Bu Ningsih",
      },
      logo: {
        src: unsplash("photo-1509440159596-0249088772ff", 300),
        alt: "Logo Warung Kelontong Bu Ningsih",
      },
    },
    minimartAsrama: {
      cover: {
        src: unsplash("photo-1601599561213-832382fd07ba", 900),
        alt: "Minimart Asrama Mahasiswa",
      },
      logo: {
        src: unsplash("photo-1556228720-195a672e8a03", 300),
        alt: "Logo Minimart Asrama Mahasiswa",
      },
    },
    kiosSnackMinuman: {
      cover: {
        src: unsplash("photo-1580913428735-bd3c269d6a82", 900),
        alt: "Kios Snack & Minuman Dingin",
      },
      logo: {
        src: unsplash("photo-1551024709-8f23befc6f87", 300),
        alt: "Logo Kios Snack & Minuman Dingin",
      },
    },
    tokoKebutuhanKos: {
      cover: {
        src: unsplash("photo-1583947215259-38e31be8751f", 900),
        alt: "Toko Kebutuhan Kos & Kebersihan",
      },
      logo: {
        src: unsplash("photo-1456735190827-d1262f71b8a3", 300),
        alt: "Logo Toko Kebutuhan Kos & Kebersihan",
      },
    },
    warungSegarHarian: {
      cover: {
        src: unsplash("photo-1543168256-418811576931", 900),
        alt: "Warung Sayur & Kelontong Segar",
      },
      logo: {
        src: unsplash("photo-1518843875459-f738682238a6", 300),
        alt: "Logo Warung Sayur & Kelontong Segar",
      },
    },
    tokoKopiDapur: {
      cover: {
        src: unsplash("photo-1441986300917-64674bd600d8", 900),
        alt: "Toko Bahan Dapur & Seduhan",
      },
      logo: {
        src: unsplash("photo-1559056199-641a0ac8b55e", 300),
        alt: "Logo Toko Bahan Dapur & Seduhan",
      },
    },
  } satisfies Record<string, MerchantMedia>,

  menu: {
    "beras-premium-5kg": {
      src: unsplash("photo-1586201375761-83865001e31c"),
      alt: "Beras Pulen Premium 5 kg",
    },
    "beras-medium-2kg": {
      src: unsplash("photo-1536304993881-ff6e9eefa2a6"),
      alt: "Beras Harian Kemasan 2 kg",
    },
    "minyak-goreng-1l": {
      src: unsplash("photo-1474979266404-7eaacbcd87c5"),
      alt: "Minyak Goreng Pouch 1 Liter",
    },
    "minyak-goreng-2l": {
      src: unsplash("photo-1620706857370-e1b9770e8bb1"),
      alt: "Minyak Goreng Kemasan 2 Liter",
    },
    "telur-ayam-1kg": {
      src: unsplash("photo-1506976785307-8732e854ad03"),
      alt: "Telur Ayam Negeri Segar 1 kg",
    },
    "telur-ayam-setengah-kg": {
      src: unsplash("photo-1582722872445-44dc5f7e3c8f"),
      alt: "Telur Ayam Negeri 1/2 kg (8 butir)",
    },
    "gula-pasir-1kg": {
      src: unsplash("photo-1581441363689-1f3c3c414635"),
      alt: "Gula Pasir Kristal Putih 1 kg",
    },
    "tepung-terigu-1kg": {
      src: unsplash("photo-1627485937980-221c88ac04f9"),
      alt: "Tepung Terigu Serbaguna 1 kg",
    },
    "mie-instan-goreng-5pcs": {
      src: unsplash("photo-1612929633738-8fe44f7ec841"),
      alt: "Paket Mie Instan Goreng (5 Bungkus)",
    },
    "mie-instan-kuah-soto": {
      src: unsplash("photo-1569718212165-3a8278d5f624"),
      alt: "Paket Mie Instan Kuah Soto (5 Bungkus)",
    },
    "sarden-kaleng-tomat": {
      src: unsplash("photo-1584263347416-85a696b4eda7"),
      alt: "Ikan Sarden Kaleng Saus Tomat 155g",
    },
    "kecap-manis-botol": {
      src: unsplash("photo-1596040033229-a9821ebd058d"),
      alt: "Kecap Manis Kedelai Hitam 275ml",
    },
    "saus-sambal-pedas": {
      src: unsplash("photo-1588166524941-3bf61a9c41db"),
      alt: "Saus Sambal Ekstra Pedas 335ml",
    },
    "bumbu-dapur-lengkap": {
      src: unsplash("photo-1532336414038-cf19250c5757"),
      alt: "Paket Bumbu Dapur & Rempah Harian",
    },
    "air-mineral-600ml-pack": {
      src: unsplash("photo-1548839140-29a749e1cf4d"),
      alt: "Air Mineral Botol 600ml (Isi 6)",
    },
    "air-galon-isi-ulang": {
      src: unsplash("photo-1523362628745-0c100150b504"),
      alt: "Air Mineral Galon 19 Liter",
    },
    "susu-uht-1l": {
      src: unsplash("photo-1563636619-e9143da7973b"),
      alt: "Susu UHT Full Cream 1 Liter",
    },
    "teh-botol-dingin": {
      src: unsplash("photo-1556679343-c7306c1976bc"),
      alt: "Minuman Teh Melati Dingin 450ml",
    },
    "minuman-jeruk-botol": {
      src: unsplash("photo-1613478223719-2ab802602423"),
      alt: "Minuman Sari Jeruk Vitamin C 350ml",
    },
    "kopi-sachet-renceng": {
      src: unsplash("photo-1559056199-641a0ac8b55e"),
      alt: "Kopi Susu Sachet (1 Renceng / 10 pcs)",
    },
    "teh-celup-melati-box": {
      src: unsplash("photo-1564890369478-c89ca6d9cde9"),
      alt: "Teh Celup Wangi Melati (Isi 25)",
    },
    "roti-tawar-gandum": {
      src: unsplash("photo-1509440159596-0249088772ff"),
      alt: "Roti Tawar Lembut Kemasan",
    },
    "selai-cokelat-kacang": {
      src: unsplash("photo-1515037893149-de7f840978e2"),
      alt: "Selai Cokelat Kacang Toples 200g",
    },
    "keripik-kentang-rumput-laut": {
      src: unsplash("photo-1566478989037-eec170784d0b"),
      alt: "Keripik Kentang Renyah 68g",
    },
    "biskuit-cokelat-krim": {
      src: unsplash("photo-1558961363-fa8fdf82db35"),
      alt: "Biskuit Cokelat Krim Kemasan Keluarga",
    },
    "kacang-atom-gurih": {
      src: unsplash("photo-1621939514649-280e2ee25f60"),
      alt: "Kacang Atom & Camilan Warung 150g",
    },
    "sabun-mandi-cair": {
      src: unsplash("photo-1556228720-195a672e8a03"),
      alt: "Sabun Mandi Cair Refill 450ml",
    },
    "sampo-anti-ketombe": {
      src: unsplash("photo-1608248597279-f99d160bfcbc"),
      alt: "Sampo Perawatan Rambut 170ml",
    },
    "pasta-sikat-gigi": {
      src: unsplash("photo-1559591937-e6821487a77b"),
      alt: "Pasta Gigi Herbal 190g",
    },
    "deterjen-cair-750ml": {
      src: unsplash("photo-1583947215259-38e31be8751f"),
      alt: "Deterjen Cair Konsentrat 750ml",
    },
    "tisu-wajah-lembut": {
      src: unsplash("photo-1584556812952-905ffd0c611a"),
      alt: "Tisu Wajah 2 Ply (250 Lembar)",
    },
    "paket-atk-mahasiswa": {
      src: unsplash("photo-1456735190827-d1262f71b8a3"),
      alt: "Buku Tulis Kampus + Pulpen Gel (Paket)",
    },
  } satisfies Record<string, MediaItem>,

  avatars: {
    customer1: {
      src: unsplash("photo-1534528741775-53994a69daeb", 300),
      alt: "Foto profil pelanggan 1",
    },
    customer2: {
      src: unsplash("photo-1507003211169-0a1dd7228f2d", 300),
      alt: "Foto profil pelanggan 2",
    },
    customer3: {
      src: unsplash("photo-1517841905240-472988babdf9", 300),
      alt: "Foto profil pelanggan 3",
    },
    customer4: {
      src: unsplash("photo-1539571696357-5a69c17a67c6", 300),
      alt: "Foto profil pelanggan 4",
    },
    merchantOwner: {
      src: unsplash("photo-1500648767791-00dcc994a43e", 300),
      alt: "Foto profil pemilik toko kelontong",
    },
    adminUser: {
      src: unsplash("photo-1573496359142-b8d87734a5a2", 300),
      alt: "Foto profil admin PADAMARA",
    },
  },

  drivers: {
    driver1: {
      src: unsplash("photo-1558981806-ec527fa84c39", 800),
      alt: "Motor driver untuk pengantaran mahasiswa",
    },
    driver2: {
      src: unsplash("photo-1519085360753-af0119f7cbe7", 300),
      alt: "Driver Mahasiswa 2",
    },
    driver3: {
      src: unsplash("photo-1524504388940-b1c1722653e1", 300),
      alt: "Driver Mahasiswa 3",
    },
    driver4: {
      src: unsplash("photo-1522075469751-3a6694fb2f61", 300),
      alt: "Driver Mahasiswa 4",
    },
  },

  placeholders: {
    fallback: {
      src: "https://picsum.photos/seed/padamara-kelontong/800/600",
      alt: "Produk toko kelontong PADAMARA",
    },
    merchantCover: {
      src: "https://picsum.photos/seed/padamara-warung/900/500",
      alt: "Sampul toko kelontong PADAMARA",
    },
    merchantLogo: {
      src: "https://picsum.photos/seed/padamara-toko/300/300",
      alt: "Logo toko kelontong PADAMARA",
    },
    menuItem: {
      src: "https://picsum.photos/seed/padamara-produk/800/600",
      alt: "Produk PADAMARA",
    },
    avatar: {
      src: "https://picsum.photos/seed/padamara-user/300/300",
      alt: "Avatar pengguna PADAMARA",
    },
  },
} as const;

function isMediaItem(value: unknown): value is MediaItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "src" in value &&
    "alt" in value &&
    typeof (value as MediaItem).src === "string" &&
    typeof (value as MediaItem).alt === "string"
  );
}

/**
 * Resolve any dot-separated path in MEDIA (e.g. "categories.sembako", "merchants.kelontongPadamara.cover").
 * Falls back safely to MEDIA.placeholders.fallback if not found.
 */
export function getMedia(path: string): MediaItem {
  const segments = path.split(".").filter(Boolean);
  let current: unknown = MEDIA;

  for (const segment of segments) {
    if (
      typeof current === "object" &&
      current !== null &&
      segment in current
    ) {
      current = (current as Record<string, unknown>)[segment];
    } else {
      return MEDIA.placeholders.fallback;
    }
  }

  return isMediaItem(current) ? current : MEDIA.placeholders.fallback;
}

/**
 * Resolve a product image by slug (e.g. "beras-premium-5kg") with automatic fallback.
 */
export function getMenuImage(slug: string): MediaItem {
  const normalized = slug.trim().toLowerCase();
  const menuRecord = MEDIA.menu as Record<string, MediaItem>;
  if (normalized in menuRecord && menuRecord[normalized]) {
    return menuRecord[normalized];
  }

  const matchedKey = Object.keys(menuRecord).find(
    (key) => normalized.includes(key) || key.includes(normalized)
  );
  if (matchedKey && menuRecord[matchedKey]) {
    return menuRecord[matchedKey];
  }

  return MEDIA.placeholders.menuItem;
}

/**
 * Helper to resolve an optional database image_url with a guaranteed MEDIA fallback.
 */
export function resolveImageOrFallback(
  url: string | null | undefined,
  fallbackPath: string,
  altOverride?: string
): MediaItem {
  const fallback = getMedia(fallbackPath);
  if (url && url.trim().length > 0) {
    return {
      src: url.trim(),
      alt: altOverride ?? fallback.alt,
    };
  }
  return altOverride ? { src: fallback.src, alt: altOverride } : fallback;
}
