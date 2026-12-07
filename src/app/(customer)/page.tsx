"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MEDIA } from "@/config/media";
import { SITE_CONFIG } from "@/config/site";
import {
  DEMO_STORAGE_KEYS,
  type MerchantProfileDTO,
} from "@/lib/merchant-demo-data";
import { formatDistanceKm, formatRupiah } from "@/lib/utils";

const CATEGORIES = [
  { slug: "sembako", label: "Sembako", media: MEDIA.categories.sembako },
  { slug: "mie-instan", label: "Mie Instan", media: MEDIA.categories.mieInstan },
  { slug: "minuman", label: "Minuman", media: MEDIA.categories.minuman },
  { slug: "camilan", label: "Snack Warung", media: MEDIA.categories.camilan },
  { slug: "kopi-teh", label: "Kopi & Teh", media: MEDIA.categories.kopiTeh },
  { slug: "sabun-mandi", label: "Alat Mandi", media: MEDIA.categories.sabunMandi },
  { slug: "kebersihan", label: "Kebersihan", media: MEDIA.categories.kebersihan },
  { slug: "alat-tulis", label: "ATK Kampus", media: MEDIA.categories.alatTulis },
] as const;

const FEATURED_MERCHANTS = [
  {
    slug: "toko-kelontong-padamara",
    name: "Toko Kelontong Padamara",
    category: "Sembako & Harian",
    rating: 4.9,
    ratingCount: 214,
    distanceKm: 0.4,
    etaMinutes: "12–18 mnt",
    deliveryFee: 5000,
    isOpen: true,
    media: MEDIA.merchants.kelontongPadamara,
  },
  {
    slug: "warung-sembako-berkah",
    name: "Warung Sembako Berkah",
    category: "Sembako & Dapur",
    rating: 4.8,
    ratingCount: 342,
    distanceKm: 0.6,
    etaMinutes: "15–20 mnt",
    deliveryFee: 5000,
    isOpen: true,
    media: MEDIA.merchants.warungSembakoBerkah,
  },
  {
    slug: "kios-harian-kampus",
    name: "Kios Harian Kampus",
    category: "Snack & Minuman",
    rating: 4.9,
    ratingCount: 186,
    distanceKm: 0.3,
    etaMinutes: "10–15 mnt",
    deliveryFee: 5000,
    isOpen: true,
    media: MEDIA.merchants.kiosHarianKampus,
  },
  {
    slug: "toko-murah-jaya",
    name: "Toko Kelontong Murah Jaya",
    category: "Bumbu & Harian",
    rating: 4.7,
    ratingCount: 158,
    distanceKm: 0.9,
    etaMinutes: "18–25 mnt",
    deliveryFee: 7000,
    isOpen: true,
    media: MEDIA.merchants.tokoMurahJaya,
  },
  {
    slug: "minimart-asrama",
    name: "Minimart Asrama Mahasiswa",
    category: "Alat Mandi & Kos",
    rating: 4.8,
    ratingCount: 95,
    distanceKm: 0.5,
    etaMinutes: "12–18 mnt",
    deliveryFee: 5000,
    isOpen: true,
    media: MEDIA.merchants.minimartAsrama,
  },
  {
    slug: "kelontong-bu-ningsih",
    name: "Warung Kelontong Bu Ningsih",
    category: "Roti & Sarapan",
    rating: 4.9,
    ratingCount: 74,
    distanceKm: 0.8,
    etaMinutes: "15–22 mnt",
    deliveryFee: 6000,
    isOpen: false,
    media: MEDIA.merchants.kelontongBuNingsih,
  },
] as const;

export default function CustomerHomePage() {
  const [demoProfile, setDemoProfile] =
    React.useState<MerchantProfileDTO | null>(null);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.profile);
      if (saved) {
        setDemoProfile(JSON.parse(saved) as MerchantProfileDTO);
      }
    } catch {
      // Ignore invalid demo storage.
    }
  }, []);

  return (
    <div className="container py-6 sm:py-8 space-y-10 animate-fade-up">
      {/* Hero Section with Signature PADAMARA Arch Image */}
      <section className="relative overflow-hidden rounded-3xl bg-forest-900 text-cream-100 shadow-brand-md">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
          <div className="space-y-4 lg:col-span-7">
            <Badge className="bg-olive-600 text-cream-100 border-0 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Diantar Driver Mahasiswa Terverifikasi
            </Badge>

            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-cream-100">
              Belanja Toko Kelontong & Kebutuhan Harian, Praktis Sampai Kos.
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-cream-100/80 leading-relaxed">
              Pesan sembako, mie instan, minuman dingin, snack, hingga kebutuhan
              kos dari warung kelontong sekitar kampus dengan pengantaran cepat.
            </p>

            {/* Quick Search Form */}
            <form
              action="/search"
              method="GET"
              className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-xl"
            >
              <label htmlFor="home-search" className="sr-only">
                Cari produk kelontong atau nama toko
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="home-search"
                  name="q"
                  type="search"
                  placeholder="Cari beras, minyak goreng, mie instan, atau nama toko..."
                  className="h-12 w-full rounded-xl bg-cream-100 pl-10 pr-4 text-sm text-forest-900 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-cream-300"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="bg-cream-300 text-forest-900 hover:bg-cream-100 font-semibold shrink-0"
              >
                Cari Produk
              </Button>
            </form>
          </div>

          {/* Arch-shaped Hero Visual */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-[4/4.3] animate-float-gentle">
              <SafeImage
                src={MEDIA.hero.mainBanner.src}
                alt={MEDIA.hero.mainBanner.alt}
                fill
                priority
                arch
                containerClassName="ring-4 ring-cream-100/15 shadow-brand-lg"
                sizes="(max-width: 1024px) 360px, 400px"
              />
              <div className="absolute -bottom-3 left-4 right-4 rounded-2xl bg-cream-100 p-3 text-forest-900 shadow-brand-md flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-olive-600/15 text-olive-600">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">
                      Ongkir Mulai {formatRupiah(SITE_CONFIG.defaultFees.baseDeliveryFee)}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Estimasi 12–20 menit area kampus
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  QRIS & E-Wallet
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Arch-Shaped Category Chips */}
      <section aria-labelledby="kategori-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="kategori-heading"
              className="font-heading text-lg sm:text-xl font-bold text-forest-900"
            >
              Kategori Toko Kelontong
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Sembako, jajanan warung, hingga kebutuhan kos harian
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-olive-600 hover:underline"
          >
            Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:grid-cols-4 md:grid-cols-8">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/search?kategori=${category.slug}`}
              className="group flex flex-col items-center gap-2 rounded-2xl p-1.5 transition-colors hover:bg-cream-200/80"
            >
              <div className="relative w-full aspect-[4/4.6] max-w-[84px]">
                <SafeImage
                  src={category.media.src}
                  alt={category.media.alt}
                  fill
                  arch
                  sizes="90px"
                  containerClassName="border border-border/70 shadow-brand-xs transition-transform duration-200 group-hover:-translate-y-0.5"
                />
              </div>
              <span className="text-center text-xs font-medium text-forest-900 leading-tight line-clamp-2">
                {category.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Campus Grocery Stores */}
      <section aria-labelledby="terdekat-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="terdekat-heading"
              className="font-heading text-lg sm:text-xl font-bold text-forest-900"
            >
              Toko Kelontong Terdekat
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Semua produk toko telah melalui kurasi dan persetujuan admin PADAMARA
            </p>
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-olive-600 hover:underline"
          >
            Lihat semua
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_MERCHANTS.map((merchant) => (
            <Link
              key={merchant.slug}
              href={`/toko/${merchant.slug}`}
              className="group block"
            >
              <Card className="overflow-hidden transition-all duration-200 hover:shadow-brand-md hover:-translate-y-0.5">
                <div className="relative aspect-[16/10] w-full">
                  <SafeImage
                    src={
                      merchant.slug === "toko-kelontong-padamara" &&
                      demoProfile?.cover_url
                        ? demoProfile.cover_url
                        : merchant.media.cover.src
                    }
                    alt={merchant.media.cover.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge
                      variant={merchant.isOpen ? "success" : "secondary"}
                      className="bg-white/95 backdrop-blur-sm"
                    >
                      {merchant.isOpen ? "Buka" : "Tutup"}
                    </Badge>
                  </div>
                  <div className="absolute right-3 bottom-3 rounded-full bg-forest-900/90 px-2.5 py-1 text-xs font-semibold text-cream-100 flex items-center gap-1">
                    <Star className="h-3 w-3 fill-cream-300 text-cream-300" />
                    <span>{merchant.rating.toFixed(1)}</span>
                    <span className="text-cream-100/70 font-normal">
                      ({merchant.ratingCount})
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heading text-base font-bold text-forest-900 line-clamp-1 group-hover:text-olive-600 transition-colors">
                      {merchant.name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-cream-300 px-2 py-0.5 text-[11px] font-medium text-forest-900">
                      {merchant.category}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-olive-600" />
                      {formatDistanceKm(merchant.distanceKm)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-olive-600" />
                      {merchant.etaMinutes}
                    </span>
                    <span className="font-semibold text-forest-900">
                      Ongkir {formatRupiah(merchant.deliveryFee)}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Mobile Portal Switcher Card */}
      <section className="md:hidden">
        <Card className="bg-cream-200/80 border-border p-4 space-y-3">
          <p className="font-heading text-sm font-bold text-forest-900">
            Akses Portal Peran Lainnya
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/merchant/login">Mitra Toko</Link>
            </Button>
            <Button variant="default" size="sm" asChild>
              <Link href="/driver/login">Driver</Link>
            </Button>
            <Button variant="secondary" size="sm" asChild>
              <Link href="/admin/login">Admin</Link>
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
