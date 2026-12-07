"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Bike,
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Navigation,
  Package,
  Plus,
  Power,
  Sparkles,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import {
  claimOrderAction,
  toggleDriverOnlineAction,
} from "@/app/actions/driver";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { MEDIA } from "@/config/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useDriverStore } from "@/stores/driver-store";
import { cn, formatDistanceKm, formatRupiah } from "@/lib/utils";

const CAMPUS_HOTSPOTS = [
  {
    name: "Toko Kelontong Padamara",
    area: "Gerbang Utama Kampus",
    demand: "Sangat Ramai",
    waitTime: "~3 mnt",
    distanceKm: 0.3,
    cover: MEDIA.merchants.kelontongPadamara.cover,
  },
  {
    name: "Warung Sembako Berkah",
    area: "Jl. Margonda Kampus",
    demand: "Ramai",
    waitTime: "~4 mnt",
    distanceKm: 0.5,
    cover: MEDIA.merchants.warungSembakoBerkah.cover,
  },
  {
    name: "Kios Harian Kampus",
    area: "Gerbang Barat",
    demand: "Sangat Ramai",
    waitTime: "~2 mnt",
    distanceKm: 0.4,
    cover: MEDIA.merchants.kiosHarianKampus.cover,
  },
  {
    name: "Minimart Asrama Mahasiswa",
    area: "Zona Asrama",
    demand: "Stabil",
    waitTime: "~5 mnt",
    distanceKm: 0.6,
    cover: MEDIA.merchants.minimartAsrama.cover,
  },
] as const;

export default function DriverHomePage() {
  const router = useRouter();
  const [hydrated, setHydrated] = React.useState(false);
  const [claimingId, setClaimingId] = React.useState<string | null>(null);
  const [filterMode, setFilterMode] = React.useState<
    "all" | "highest" | "nearest"
  >("all");

  const {
    isOnline,
    activeOrder,
    availableOrders,
    completedOrders,
    payouts,
    vehicleProfile,
    setOnline,
    claimOrderLocal,
    spawnSampleOrdersLocal,
  } = useDriverStore();

  React.useEffect(() => {
    setHydrated(true);
  }, []);

  const totalEarned = hydrated
    ? completedOrders.reduce((sum, o) => sum + o.netEarning, 0)
    : 0;
  const totalWithdrawn = hydrated
    ? payouts.reduce((sum, p) => sum + p.amount, 0)
    : 0;
  const availableBalance = Math.max(0, totalEarned - totalWithdrawn);
  const completedCount = hydrated ? completedOrders.length : 0;

  // Daily student bonus target: 5 completed deliveries -> +Rp 15.000
  const bonusTarget = 5;
  const bonusProgress = Math.min(bonusTarget, completedCount);
  const bonusPct = Math.round((bonusProgress / bonusTarget) * 100);

  const filteredOrders = React.useMemo(() => {
    const copy = [...availableOrders];
    if (filterMode === "highest") {
      return copy.sort((a, b) => b.netEarning - a.netEarning);
    }
    if (filterMode === "nearest") {
      return copy.sort((a, b) => a.distanceKm - b.distanceKm);
    }
    return copy;
  }, [availableOrders, filterMode]);

  const handleToggleOnline = async (nextState?: boolean) => {
    const next = typeof nextState === "boolean" ? nextState : !isOnline;
    setOnline(next);
    if (isSupabaseConfigured()) {
      await toggleDriverOnlineAction(next);
    }
    toast(next ? "Status Online Aktif!" : "Status Offline Aktif", {
      description: next
        ? "Anda kini dapat memilih dan mengambil pesanan di bursa kampus."
        : "Anda sedang istirahat dan tidak menerima pesanan baru.",
    });
  };

  const handleClaim = async (orderId: string) => {
    setClaimingId(orderId);
    try {
      if (isSupabaseConfigured()) {
        const res = await claimOrderAction(orderId);
        if (!res.success && res.error !== "DEMO_MODE") {
          toast.error(res.error ?? "Gagal mengambil pesanan.");
          return;
        }
      }

      const localRes = claimOrderLocal(orderId);
      if (!localRes.success) {
        toast.error(localRes.message);
        return;
      }

      toast.success(localRes.message);
      router.push("/driver/orders");
    } finally {
      setClaimingId(null);
    }
  };

  if (!hydrated) {
    return (
      <div className="container py-6 space-y-6">
        <div className="h-60 animate-pulse rounded-3xl bg-cream-200" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="h-28 animate-pulse rounded-2xl bg-cream-200" />
          <div className="h-28 animate-pulse rounded-2xl bg-cream-200" />
          <div className="h-28 animate-pulse rounded-2xl bg-cream-200" />
          <div className="h-28 animate-pulse rounded-2xl bg-cream-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="container py-6 sm:py-8 space-y-8 animate-fade-up">
      {/* 1. Bright White Hero Command Banner (Matches Customer Richness) */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-white shadow-brand-md">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent" className="px-3 py-1">
                <Sparkles className="h-3.5 w-3.5" />
                KTM Terverifikasi · Mitra Aktif
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <Bike className="h-3.5 w-3.5 text-olive-600" />
                {vehicleProfile.vehicleName} ({vehicleProfile.plateNumber})
              </Badge>
            </div>

            <h1 className="font-heading text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-forest-900">
              Siap Antar Belanjaan Kampus & Tambah Uang Saku Hari Ini?
            </h1>

            <p className="max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
              Ambil pesanan dari toko kelontong terdekat di sekitar kampus,
              antar di sela jadwal kuliah, dan cairkan upah langsung ke E-Wallet
              Anda kapan saja.
            </p>

            {/* Interactive White/Cream Status Control Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1 max-w-xl">
              <div
                className={cn(
                  "flex flex-1 items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors",
                  isOnline
                    ? "border-brand-success/35 bg-brand-success/10"
                    : "border-border bg-cream-100"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "h-3 w-3 rounded-full",
                      isOnline
                        ? "bg-brand-success animate-pulse"
                        : "bg-neutral-400"
                    )}
                  />
                  <div>
                    <p className="text-xs font-bold text-forest-900">
                      {isOnline
                        ? "Anda Sedang Online (Siap Antar)"
                        : "Anda Sedang Offline (Istirahat)"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {isOnline
                        ? `${availableOrders.length} pesanan siap diambil di sekitar Anda`
                        : "Geser sakelar untuk mulai menerima pesanan"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={isOnline}
                  onCheckedChange={(checked) => handleToggleOnline(checked)}
                  aria-label="Sakelar status Online Driver"
                />
              </div>

              <Button
                type="button"
                size="lg"
                variant={isOnline ? "outline" : "default"}
                onClick={() => handleToggleOnline(!isOnline)}
                className="shrink-0"
              >
                <Power className="h-4 w-4" />
                {isOnline ? "Matikan Online" : "Mulai Online"}
              </Button>
            </div>
          </div>

          {/* Right Arch Visual Showcase */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[300px] sm:max-w-[340px] aspect-[4/4.2] animate-float-gentle">
              <SafeImage
                src={MEDIA.hero.mainBanner.src}
                alt="Toko Kelontong Sekitar Kampus PADAMARA"
                fill
                priority
                arch
                sizes="360px"
                containerClassName="border-4 border-cream-200 shadow-brand-lg"
              />
              <div className="absolute -bottom-3 left-4 right-4 rounded-2xl border border-border bg-white p-3 shadow-brand-md flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-300 text-olive-600">
                    <Flame className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-forest-900 truncate">
                      Zona Gerbang Utama Ramai
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Rata-rata jarak antar hanya 0,5–0,8 km
                    </p>
                  </div>
                </div>
                <Badge variant="success" className="shrink-0">
                  Aktif
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Active Delivery Spotlight (if driver currently has an active order) */}
      {activeOrder && (
        <Card className="overflow-hidden border-2 border-brand-success/45 bg-white shadow-brand-md animate-scale-in">
          <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4 min-w-0">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-cream-200">
                <SafeImage
                  src={
                    activeOrder.merchantCoverUrl ??
                    MEDIA.merchants.kelontongPadamara.cover.src
                  }
                  alt={activeOrder.merchantName}
                  fill
                  sizes="80px"
                />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">
                    <Bike className="h-3 w-3" />
                    Misi Pengantaran Aktif
                  </Badge>
                  <span className="rounded-md bg-cream-300 px-2 py-0.5 font-mono text-xs font-bold text-forest-900">
                    {activeOrder.orderNumber}
                  </span>
                </div>
                <h2 className="font-heading text-lg font-extrabold text-forest-900">
                  {activeOrder.status === "driver_assigned"
                    ? `Langkah 1: Ambil Barang di ${activeOrder.merchantName}`
                    : `Langkah 2: Antar ke ${activeOrder.customerName} (${activeOrder.deliveryLabel})`}
                </h2>
                <p className="text-xs text-muted-foreground truncate">
                  {activeOrder.status === "driver_assigned"
                    ? activeOrder.merchantAddress
                    : activeOrder.deliveryAddress}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-between gap-3 shrink-0">
              <div className="sm:text-right">
                <p className="text-[11px] text-muted-foreground">
                  Upah Pengantaran Ini
                </p>
                <p className="font-heading text-xl font-extrabold text-brand-success">
                  +{formatRupiah(activeOrder.netEarning)}
                </p>
              </div>
              <Button asChild>
                <Link href="/driver/orders">
                  Buka Peta & Selesaikan Misi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 3. Four Rich KPI & Student Bonus Milestone Cards */}
      <section
        aria-label="Statistik performa driver"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Link href="/driver/earnings" className="block group">
          <Card className="h-full bg-white hover-lift">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Saldo Siap Tarik
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-300 text-olive-600">
                  <Wallet className="h-4 w-4" />
                </span>
              </div>
              <p className="font-heading text-2xl font-extrabold text-forest-900 group-hover:text-olive-600 transition-colors">
                {formatRupiah(availableBalance)}
              </p>
              <p className="text-xs text-brand-success font-medium">
                Cair instan ke DANA / GoPay / OVO →
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/driver/orders" className="block group">
          <Card className="h-full bg-white hover-lift">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Selesai Diantar
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-300 text-olive-600">
                  <Navigation className="h-4 w-4" />
                </span>
              </div>
              <p className="font-heading text-2xl font-extrabold text-forest-900">
                {completedCount}{" "}
                <span className="text-sm font-semibold text-muted-foreground">
                  pesanan
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                Total kumulatif upah {formatRupiah(totalEarned)}
              </p>
            </CardContent>
          </Card>
        </Link>

        {/* Daily Student Incentive Progress Card */}
        <Card className="h-full bg-white hover-lift sm:col-span-2 lg:col-span-1">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Bonus Harian Kampus
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-olive-600/15 text-olive-600">
                <Award className="h-4 w-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <p className="font-heading text-lg font-extrabold text-forest-900">
                {bonusProgress} / {bonusTarget} Misi
              </p>
              <Badge variant={bonusProgress >= bonusTarget ? "success" : "secondary"}>
                +Rp 15.000
              </Badge>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-olive-600 transition-all duration-500"
                style={{ width: `${bonusPct}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {bonusProgress >= bonusTarget
                ? "Target harian tercapai! Bonus aktif."
                : `${bonusTarget - bonusProgress} pengantaran lagi untuk klaim bonus!`}
            </p>
          </CardContent>
        </Card>

        <Link href="/driver/profile" className="block group">
          <Card className="h-full bg-white hover-lift">
            <CardContent className="p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Rating & Performa
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-300 text-olive-600">
                  <Star className="h-4 w-4 fill-olive-600" />
                </span>
              </div>
              <p className="font-heading text-2xl font-extrabold text-forest-900">
                4.95{" "}
                <span className="text-sm font-semibold text-muted-foreground">
                  / 5.0
                </span>
              </p>
              <p className="text-xs text-brand-success font-medium flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                98% pengantaran tepat waktu
              </p>
            </CardContent>
          </Card>
        </Link>
      </section>

      {/* 4. Bursa Pesanan Siap Diambil (Rich Photo Cards + Filter Chips) */}
      <section aria-labelledby="bursa-pesanan-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="bursa-pesanan-heading"
              className="font-heading text-xl font-bold text-forest-900"
            >
              Bursa Pesanan Siap Diambil ({isOnline ? filteredOrders.length : 0})
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Pesanan sudah dikemas oleh toko kelontong dan siap diantar ke
              lokasi mahasiswa
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: "Semua" },
                { key: "highest", label: "Upah Tertinggi" },
                { key: "nearest", label: "Jarak Terdekat" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilterMode(f.key)}
                className={
                  filterMode === f.key
                    ? "rounded-full bg-forest-900 px-3.5 py-1.5 text-xs font-semibold text-cream-100 transition-colors"
                    : "rounded-full bg-white border border-border px-3.5 py-1.5 text-xs font-medium text-forest-900 hover:bg-cream-200 transition-colors"
                }
              >
                {f.label}
              </button>
            ))}

            {isOnline && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  spawnSampleOrdersLocal();
                  toast.success("1 pesanan simulasi baru masuk ke bursa!");
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Simulasi Order
              </Button>
            )}
          </div>
        </div>

        {!isOnline ? (
          <Card className="bg-white p-8 text-center space-y-3">
            <p className="font-heading text-base font-bold text-forest-900">
              Anda Sedang dalam Mode Offline
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Aktifkan status Online di bagian atas halaman untuk melihat dan
              mengambil pesanan toko kelontong sekitar kampus.
            </p>
            <div>
              <Button type="button" onClick={() => handleToggleOnline(true)}>
                <Power className="h-4 w-4" />
                Aktifkan Online Sekarang
              </Button>
            </div>
          </Card>
        ) : filteredOrders.length === 0 ? (
          <Card className="bg-white p-8 text-center space-y-3">
            <p className="font-heading text-base font-bold text-forest-900">
              Semua pesanan saat ini sudah diambil
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Klik tombol di bawah untuk memunculkan pesanan simulasi baru dari
              toko kelontong kampus.
            </p>
            <div>
              <Button
                type="button"
                onClick={() => {
                  spawnSampleOrdersLocal();
                  toast.success("Pesanan simulasi baru siap diambil!");
                }}
              >
                <Plus className="h-4 w-4" />
                Munculkan Pesanan Simulasi
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredOrders.map((order) => (
              <Card
                key={order.id}
                className="overflow-hidden bg-white flex flex-col justify-between hover-lift"
              >
                <div>
                  {/* Store Cover Photo Header */}
                  <div className="relative h-36 w-full bg-cream-200">
                    <SafeImage
                      src={
                        order.merchantCoverUrl ??
                        MEDIA.merchants.kelontongPadamara.cover.src
                      }
                      alt={order.merchantName}
                      fill
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/15 to-transparent" />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <Badge variant="success" className="bg-white/95 backdrop-blur-sm">
                        Siap Diambil
                      </Badge>
                      <span className="rounded-full bg-forest-900/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-cream-100">
                        {order.orderNumber}
                      </span>
                    </div>
                    <div className="absolute right-3 bottom-3 rounded-xl bg-white px-2.5 py-1 text-right shadow-brand-sm">
                      <p className="font-heading text-sm font-extrabold text-brand-success">
                        +{formatRupiah(order.netEarning)}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        Upah bersih
                      </p>
                    </div>
                    <div className="absolute left-3 bottom-3 right-28">
                      <h3 className="font-heading text-base font-bold text-cream-100 truncate">
                        {order.merchantName}
                      </h3>
                    </div>
                  </div>

                  {/* Pickup & Dropoff Route Details */}
                  <div className="p-4 space-y-3">
                    <div className="space-y-2 rounded-xl bg-cream-100/85 p-3 text-xs">
                      <div className="flex items-start gap-2">
                        <Store className="h-3.5 w-3.5 text-olive-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="font-semibold text-forest-900">
                            Titik Ambil:
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {order.merchantAddress}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-brand-success shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <span className="font-semibold text-forest-900">
                            Tujuan Antar:
                          </span>{" "}
                          <span className="text-forest-900 font-medium">
                            {order.deliveryLabel}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            ({formatDistanceKm(order.distanceKm)})
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Package className="h-3.5 w-3.5 text-olive-600 shrink-0" />
                      <span className="line-clamp-1">
                        {order.items
                          .map((i) => `${i.qty}x ${i.name}`)
                          .join(", ")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <Button
                    type="button"
                    className="w-full"
                    disabled={Boolean(activeOrder) || claimingId === order.id}
                    onClick={() => handleClaim(order.id)}
                  >
                    <Bike className="h-4 w-4" />
                    {activeOrder
                      ? "Selesaikan Misi Aktif Dulu"
                      : claimingId === order.id
                        ? "Mengambil Misi..."
                        : "Ambil Pesanan Ini"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 5. Zona Toko Kelontong Ramai (Campus Hotspots with Photos) */}
      <section aria-labelledby="hotspot-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="hotspot-heading"
              className="font-heading text-lg sm:text-xl font-bold text-forest-900"
            >
              Zona Toko Kelontong Ramai di Kampus
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Rekomendasi area mangkal terdekat dengan pesanan tertinggi siang
              ini
            </p>
          </div>
          <Link
            href="/driver/orders"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-olive-600 hover:underline"
          >
            Buka Misi
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CAMPUS_HOTSPOTS.map((spot) => (
            <Card
              key={spot.name}
              className="overflow-hidden bg-white hover-lift"
            >
              <div className="relative aspect-[16/10] w-full">
                <SafeImage
                  src={spot.cover.src}
                  alt={spot.cover.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 300px"
                />
                <div className="absolute left-2.5 top-2.5">
                  <Badge
                    variant={
                      spot.demand === "Sangat Ramai" ? "accent" : "secondary"
                    }
                    className="bg-white/95 text-forest-900 backdrop-blur-sm"
                  >
                    <Flame className="h-3 w-3 text-olive-600" />
                    {spot.demand}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-3.5 space-y-1.5">
                <h3 className="font-heading text-sm font-bold text-forest-900 line-clamp-1">
                  {spot.name}
                </h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-olive-600 shrink-0" />
                  {spot.area} · {formatDistanceKm(spot.distanceKm)}
                </p>
                <p className="text-[11px] font-medium text-olive-600 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Waktu kemas rata-rata {spot.waitTime}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
