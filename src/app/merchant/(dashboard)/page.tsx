"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Camera,
  ClipboardList,
  MapPin,
  Pencil,
  ShoppingBag,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { toggleMerchantOpenAction } from "@/app/actions/merchant";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  DEMO_MERCHANT_PRODUCTS,
  DEMO_MERCHANT_PROFILE,
  DEMO_STORAGE_KEYS,
  type MerchantMenuItemDTO,
  type MerchantProfileDTO,
} from "@/lib/merchant-demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatRupiah } from "@/lib/utils";

export default function MerchantDashboardPage() {
  const [profile, setProfile] = React.useState<MerchantProfileDTO>(
    DEMO_MERCHANT_PROFILE
  );
  const [products, setProducts] = React.useState<MerchantMenuItemDTO[]>(
    DEMO_MERCHANT_PRODUCTS
  );

  React.useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(DEMO_STORAGE_KEYS.profile);
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile) as MerchantProfileDTO);
      }
      const savedProducts = localStorage.getItem(DEMO_STORAGE_KEYS.products);
      if (savedProducts) {
        setProducts(JSON.parse(savedProducts) as MerchantMenuItemDTO[]);
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleToggleStore = async (checked: boolean) => {
    const nextProfile = { ...profile, is_open: checked };
    setProfile(nextProfile);

    if (isSupabaseConfigured()) {
      const res = await toggleMerchantOpenAction(checked);
      if (!res.success && res.error !== "DEMO_MODE") {
        toast.error(res.error ?? "Gagal mengubah status toko.");
        return;
      }
    } else {
      try {
        localStorage.setItem(
          DEMO_STORAGE_KEYS.profile,
          JSON.stringify(nextProfile)
        );
      } catch {
        // Ignore
      }
    }

    toast(checked ? "Toko kini berstatus Buka" : "Toko kini berstatus Tutup", {
      description: checked
        ? "Pelanggan kampus dapat memesan produk yang sudah disetujui."
        : "Toko sementara tidak menerima pesanan baru.",
    });
  };

  const approvedCount = products.filter(
    (p) => p.approval_status === "approved"
  ).length;
  const pendingCount = products.filter(
    (p) => p.approval_status === "pending"
  ).length;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Row + Store Status Switch */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Dashboard Mitra Toko
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Kelola profil toko kelontong, produk, dan pesanan harian Anda.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-2.5 shadow-brand-xs">
          <div>
            <p className="text-xs font-semibold text-forest-900">Status Toko</p>
            <p className="text-[11px] text-muted-foreground">
              {profile.is_open ? "Menerima pesanan" : "Sedang tutup"}
            </p>
          </div>
          <Switch
            checked={profile.is_open}
            onCheckedChange={handleToggleStore}
            aria-label="Ubah status buka atau tutup toko"
          />
        </div>
      </div>

      {/* Store Identity Card (Cover, Logo, Description + Direct Edit Button) */}
      <Card className="overflow-hidden shadow-brand-sm">
        <div className="relative h-40 sm:h-48 w-full bg-cream-200">
          {profile.cover_url?.startsWith("data:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.cover_url}
              alt={profile.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <SafeImage
              src={profile.cover_url}
              alt={profile.name}
              fill
              sizes="(max-width: 1024px) 100vw, 1000px"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/20 to-transparent" />
          <div className="absolute right-4 top-4">
            <Button
              size="sm"
              className="bg-cream-100 text-forest-900 hover:bg-white shadow-brand-sm"
              asChild
            >
              <Link href="/merchant/settings">
                <Camera className="h-3.5 w-3.5" />
                Ubah Foto & Deskripsi Toko
              </Link>
            </Button>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3.5">
            <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-brand-md">
              {profile.logo_url?.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.logo_url}
                  alt={`Logo ${profile.name}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <SafeImage
                  src={profile.logo_url}
                  alt={`Logo ${profile.name}`}
                  fill
                  sizes="64px"
                />
              )}
            </div>
            <div className="min-w-0 text-cream-100">
              <h2 className="font-heading text-lg sm:text-xl font-extrabold truncate">
                {profile.name}
              </h2>
              <p className="text-xs text-cream-100/85 flex items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {profile.address}
              </p>
            </div>
          </div>
        </div>
        <CardContent className="p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-forest-900/80 leading-relaxed max-w-2xl">
            {profile.description}
          </p>
          <Button variant="outline" size="sm" className="shrink-0" asChild>
            <Link href="/merchant/settings">
              <Pencil className="h-3.5 w-3.5" />
              Edit Profil Toko
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Product Approval Policy Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-olive-600/25 bg-cream-300/75 p-4 text-sm text-forest-900"
      >
        <AlertCircle className="h-5 w-5 shrink-0 text-olive-600 mt-0.5" />
        <div>
          <p className="font-semibold">
            Produk baru akan tampil setelah disetujui admin
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Setiap produk kelontong baru atau perubahan nama, harga, deskripsi,
            dan foto akan masuk antrean kurasi admin PADAMARA. Perubahan stok
            langsung aktif tanpa perlu persetujuan ulang.
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Pesanan Hari Ini
              <ShoppingBag className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              24
            </p>
            <p className="text-xs text-brand-success font-medium mt-1">
              +14% dari kemarin
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Omzet Hari Ini
              <TrendingUp className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {formatRupiah(1248000)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Rata-rata {formatRupiah(52000)} / pesanan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Produk Disetujui
              <UtensilsCrossed className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {approvedCount}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <Badge variant="warning">{pendingCount} Menunggu</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Pesanan Diproses
              <ClipboardList className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              3
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              1 baru · 1 disiapkan · 1 siap diambil
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Kelola Produk, Foto & Stok</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Tambah barang kelontong baru, edit harga/deskripsi, ganti foto
              produk, hapus barang, atau ubah status stok secara langsung.
            </p>
            <Button asChild>
              <Link href="/merchant/menu">Buka Kelola Produk</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Papan Pesanan Langsung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Pantau pesanan masuk secara realtime dari status Baru, Diproses,
              hingga Siap Diambil oleh driver mahasiswa.
            </p>
            <Button variant="secondary" asChild>
              <Link href="/merchant/orders">Buka Papan Pesanan</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
