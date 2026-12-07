import * as React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MEDIA } from "@/config/media";
import { formatRupiah } from "@/lib/utils";

const SAMPLE_GROCERY_ITEMS = [
  {
    slug: "beras-premium-5kg",
    name: "Beras Pulen Premium 5 kg",
    merchant: "Toko Kelontong Padamara",
    category: "sembako",
    price: 74000,
    media: MEDIA.menu["beras-premium-5kg"],
  },
  {
    slug: "minyak-goreng-1l",
    name: "Minyak Goreng Pouch 1 Liter",
    merchant: "Warung Sembako Berkah",
    category: "sembako",
    price: 18500,
    media: MEDIA.menu["minyak-goreng-1l"],
  },
  {
    slug: "telur-ayam-1kg",
    name: "Telur Ayam Negeri Segar 1 kg",
    merchant: "Toko Kelontong Padamara",
    category: "sembako",
    price: 29000,
    media: MEDIA.menu["telur-ayam-1kg"],
  },
  {
    slug: "mie-instan-goreng-5pcs",
    name: "Paket Mie Instan Goreng (5 pcs)",
    merchant: "Kios Harian Kampus",
    category: "mie-instan",
    price: 17500,
    media: MEDIA.menu["mie-instan-goreng-5pcs"],
  },
  {
    slug: "susu-uht-1l",
    name: "Susu UHT Full Cream 1 Liter",
    merchant: "Minimart Asrama Mahasiswa",
    category: "minuman",
    price: 19500,
    media: MEDIA.menu["susu-uht-1l"],
  },
  {
    slug: "kopi-sachet-renceng",
    name: "Kopi Susu Sachet (1 Renceng)",
    merchant: "Kios Harian Kampus",
    category: "kopi-teh",
    price: 16000,
    media: MEDIA.menu["kopi-sachet-renceng"],
  },
  {
    slug: "sabun-mandi-cair",
    name: "Sabun Mandi Cair Refill 450ml",
    merchant: "Minimart Asrama Mahasiswa",
    category: "sabun-mandi",
    price: 24500,
    media: MEDIA.menu["sabun-mandi-cair"],
  },
  {
    slug: "deterjen-cair-750ml",
    name: "Deterjen Cair Konsentrat 750ml",
    merchant: "Toko Kelontong Murah Jaya",
    category: "kebersihan",
    price: 21000,
    media: MEDIA.menu["deterjen-cair-750ml"],
  },
  {
    slug: "keripik-kentang-rumput-laut",
    name: "Keripik Kentang Renyah 68g",
    merchant: "Kios Harian Kampus",
    category: "camilan",
    price: 11500,
    media: MEDIA.menu["keripik-kentang-rumput-laut"],
  },
  {
    slug: "paket-atk-mahasiswa",
    name: "Buku Tulis Kampus + Pulpen Gel",
    merchant: "Minimart Asrama Mahasiswa",
    category: "alat-tulis",
    price: 15000,
    media: MEDIA.menu["paket-atk-mahasiswa"],
  },
] as const;

export default async function CustomerSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string }>;
}) {
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();
  const category = (params.kategori ?? "").trim().toLowerCase();

  const filtered = SAMPLE_GROCERY_ITEMS.filter((item) => {
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.merchant.toLowerCase().includes(query);
    const matchesCategory = !category || item.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="container py-6 space-y-6 animate-fade-up">
      <div className="space-y-3">
        <h1 className="font-heading text-2xl font-bold text-forest-900">
          Cari Produk Kelontong & Toko
        </h1>
        <form action="/search" method="GET" className="flex gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              placeholder="Ketik nama barang (beras, telur, sabun) atau toko..."
              className="h-11 w-full rounded-xl border border-border bg-white pl-10 pr-4 text-sm text-forest-900 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-olive-600"
            />
          </div>
          <Button type="submit">Cari</Button>
          {(query || category) && (
            <Button variant="outline" asChild>
              <Link href="/search">Reset</Link>
            </Button>
          )}
        </form>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          variant="search"
          title="Produk belum ditemukan"
          description="Coba kata kunci lain atau jelajahi semua kebutuhan harian toko kelontong sekitar kampus."
          action={
            <Button asChild>
              <Link href="/search">Lihat Semua Produk</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => (
            <Link
              key={item.slug}
              href="/toko/toko-kelontong-padamara"
              className="group block"
            >
              <Card className="overflow-hidden hover-lift">
                <div className="relative aspect-[4/3] w-full">
                  <SafeImage
                    src={item.media.src}
                    alt={item.media.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-4 space-y-1.5">
                  <Badge variant="secondary" className="text-[11px]">
                    {item.merchant}
                  </Badge>
                  <h2 className="font-heading text-sm font-bold text-forest-900 line-clamp-1 group-hover:text-olive-600 transition-colors">
                    {item.name}
                  </h2>
                  <p className="text-sm font-bold text-olive-600">
                    {formatRupiah(item.price)}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
