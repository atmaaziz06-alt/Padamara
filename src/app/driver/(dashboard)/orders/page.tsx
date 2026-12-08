"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  Bike,
  Check,
  CheckCircle2,
  Copy,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import {
  claimOrderAction,
  updateDriverDeliveryStepAction,
  updateDriverLocationAction,
} from "@/app/actions/driver";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { SITE_CONFIG } from "@/config/site";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEDIA } from "@/config/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { useDriverStore } from "@/stores/driver-store";
import {
  cn,
  formatDateID,
  formatDistanceKm,
  formatRupiah,
} from "@/lib/utils";

const LeafletTrackingMap = dynamic(
  () => import("@/components/shared/leaflet-tracking-map"),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-2xl bg-cream-200 flex items-center justify-center text-xs text-muted-foreground">
        Memuat peta rute pengantaran...
      </div>
    ),
  }
);

export default function DriverOrdersPage() {
  const [hydrated, setHydrated] = React.useState(false);
  const [updatingStep, setUpdatingStep] = React.useState(false);
  const [sendingGps, setSendingGps] = React.useState(false);
  const [checkedItems, setCheckedItems] = React.useState<Record<number, boolean>>(
    {}
  );
  const [historySearch, setHistorySearch] = React.useState("");

  const {
    isOnline,
    driverLat,
    driverLng,
    activeOrder,
    availableOrders,
    completedOrders,
    setDriverCoords,
    claimOrderLocal,
    markPickedUpLocal,
    markDeliveredLocal,
    spawnSampleOrdersLocal,
  } = useDriverStore();

  React.useEffect(() => {
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    setCheckedItems({});
  }, [activeOrder?.id]);

  const handleSendGpsLocation = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      toast.error("Browser Anda tidak mendukung GPS.");
      return;
    }
    setSendingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setDriverCoords(lat, lng);
        if (isSupabaseConfigured()) {
          await updateDriverLocationAction(lat, lng);
        }
        setSendingGps(false);
        toast.success("Titik GPS driver berhasil diperbarui di peta!");
      },
      () => {
        setSendingGps(false);
        toast.info("Menggunakan koordinat area kampus pada peta rute.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleAdvanceStep = async () => {
    if (!activeOrder) return;
    setUpdatingStep(true);
    try {
      if (activeOrder.status === "driver_assigned") {
        if (isSupabaseConfigured()) {
          const res = await updateDriverDeliveryStepAction(
            activeOrder.id,
            "picked_up"
          );
          if (!res.success && res.error !== "DEMO_MODE") {
            toast.error(res.error ?? "Gagal memperbarui status.");
            return;
          }
        }
        markPickedUpLocal();
        toast.success(
          "Langkah 1 selesai! Sekarang antar barang menuju alamat pelanggan."
        );
      } else if (activeOrder.status === "picked_up") {
        if (isSupabaseConfigured()) {
          const res = await updateDriverDeliveryStepAction(
            activeOrder.id,
            "delivered"
          );
          if (!res.success && res.error !== "DEMO_MODE") {
            toast.error(res.error ?? "Gagal menyelesaikan pesanan.");
            return;
          }
        }
        const finished = markDeliveredLocal();
        if (finished) {
          toast.success(
            `Misi Selesai! +${formatRupiah(finished.netEarning)} masuk ke Dompet Pendapatan Anda.`
          );
        }
      }
    } finally {
      setUpdatingStep(false);
    }
  };

  const handleClaim = async (orderId: string) => {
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
  };

  const filteredHistory = React.useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return completedOrders;
    return completedOrders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.merchantName.toLowerCase().includes(q) ||
        o.deliveryLabel.toLowerCase().includes(q)
    );
  }, [completedOrders, historySearch]);

  if (!hydrated) {
    return (
      <div className="container py-6 space-y-4">
        <div className="h-12 w-72 animate-pulse rounded-xl bg-cream-200" />
        <div className="h-80 animate-pulse rounded-3xl bg-cream-200" />
      </div>
    );
  }

  return (
    <div className="container py-6 sm:py-8 space-y-6 animate-fade-up">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Misi Pengantaran & Bursa Pesanan
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Panduan pengantaran 2 langkah dilengkapi peta rute, checklist
            barang, dan riwayat selesai.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            spawnSampleOrdersLocal();
            toast.success("Pesanan simulasi baru ditambahkan ke bursa!");
          }}
        >
          <Plus className="h-4 w-4" />
          Tambah Pesanan Simulasi
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="w-full sm:w-auto justify-start">
          <TabsTrigger value="active" className="gap-2">
            <Bike className="h-4 w-4" />
            Misi Aktif & Bursa (
            {activeOrder ? "1 Berjalan" : `${availableOrders.length} Tersedia`})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <PackageCheck className="h-4 w-4" />
            Riwayat Selesai ({completedOrders.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: ACTIVE DELIVERY OR AVAILABLE POOL */}
        <TabsContent value="active" className="space-y-6">
          {activeOrder ? (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left 7 Columns: Live Route Map & Step-by-Step Guide */}
              <div className="lg:col-span-7 space-y-5">
                <Card className="overflow-hidden border-olive-600/30 bg-white shadow-brand-md">
                  <div className="border-b border-border bg-cream-100/70 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Badge variant="success">Sedang Bertugas</Badge>
                      <span className="font-mono text-sm font-extrabold text-forest-900">
                        {activeOrder.orderNumber}
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(
                              activeOrder.orderNumber
                            );
                            toast.success("Kode pesanan disalin!");
                          } catch {
                            toast.info(activeOrder.orderNumber);
                          }
                        }}
                        aria-label="Salin kode pesanan"
                        className="rounded-lg p-1 text-muted-foreground hover:bg-cream-200 hover:text-forest-900"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleSendGpsLocation}
                      disabled={sendingGps}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-olive-600 hover:bg-cream-200 transition-colors"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      {sendingGps ? "Memperbarui GPS..." : "Perbarui Titik GPS"}
                    </button>
                  </div>

                  <CardContent className="p-5 space-y-5">
                    {/* 2-Step Horizontal Indicator */}
                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className={cn(
                          "rounded-2xl border p-3.5 transition-all",
                          activeOrder.status === "driver_assigned"
                            ? "border-olive-600 bg-cream-300/60 shadow-brand-xs"
                            : "border-brand-success/35 bg-brand-success/10"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                              activeOrder.status === "picked_up"
                                ? "bg-brand-success text-cream-100"
                                : "bg-forest-900 text-cream-100"
                            )}
                          >
                            {activeOrder.status === "picked_up" ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              "1"
                            )}
                          </span>
                          <span className="font-heading text-xs sm:text-sm font-bold text-forest-900">
                            Ambil di Toko
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground line-clamp-1">
                          {activeOrder.merchantName}
                        </p>
                      </div>

                      <div
                        className={cn(
                          "rounded-2xl border p-3.5 transition-all",
                          activeOrder.status === "picked_up"
                            ? "border-olive-600 bg-cream-300/60 shadow-brand-xs"
                            : "border-border bg-cream-100/60 opacity-75"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                              activeOrder.status === "picked_up"
                                ? "bg-forest-900 text-cream-100"
                                : "bg-cream-200 text-muted-foreground"
                            )}
                          >
                            2
                          </span>
                          <span className="font-heading text-xs sm:text-sm font-bold text-forest-900">
                            Antar Pelanggan
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-muted-foreground line-clamp-1">
                          {activeOrder.deliveryLabel}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Route Map */}
                    <LeafletTrackingMap
                      merchantLat={activeOrder.merchantLat}
                      merchantLng={activeOrder.merchantLng}
                      merchantName={activeOrder.merchantName}
                      deliveryLat={activeOrder.deliveryLat}
                      deliveryLng={activeOrder.deliveryLng}
                      deliveryLabel={activeOrder.deliveryLabel}
                      driverLat={driverLat}
                      driverLng={driverLng}
                    />

                    {/* Current Destination Detail Box */}
                    {activeOrder.status === "driver_assigned" ? (
                      <div className="rounded-2xl border border-olive-600/30 bg-cream-100/75 p-4 flex flex-col sm:flex-row gap-4 items-start">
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
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <Badge variant="accent">
                            Langkah 1 · Menuju Toko Kelontong
                          </Badge>
                          <h2 className="font-heading text-base font-bold text-forest-900">
                            {activeOrder.merchantName}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            {activeOrder.merchantAddress}
                          </p>
                          <div className="pt-1">
                            <Button variant="outline" size="sm" asChild>
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${activeOrder.merchantLat},${activeOrder.merchantLng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Buka Navigasi Google Maps
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-brand-success/35 bg-brand-success/5 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="success">
                            Langkah 2 · Antar ke Alamat Pelanggan
                          </Badge>
                          <span className="text-xs font-semibold text-olive-600">
                            Jarak {formatDistanceKm(activeOrder.distanceKm)}
                          </span>
                        </div>
                        <div>
                          <h2 className="font-heading text-base font-bold text-forest-900">
                            {activeOrder.customerName} —{" "}
                            {activeOrder.deliveryLabel}
                          </h2>
                          <p className="text-sm text-forest-900/85 mt-0.5">
                            {activeOrder.deliveryAddress}
                          </p>
                          {activeOrder.deliveryNotes && (
                            <p className="text-xs text-olive-600 font-medium mt-1">
                              Patokan: {activeOrder.deliveryNotes}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button variant="outline" size="sm" asChild>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${activeOrder.deliveryLat},${activeOrder.deliveryLng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Navigasi Google Maps
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                          <Button variant="accent" size="sm" asChild>
                            <a
                              href={`https://wa.me/${activeOrder.customerPhone}?text=${encodeURIComponent(`Halo Kak ${activeOrder.customerName}, saya Driver Mahasiswa PADAMARA sedang menuju lokasi untuk pesanan ${activeOrder.orderNumber}.`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              Hubungi WhatsApp Pelanggan
                            </a>
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Primary Step Action Button */}
                    <Button
                      type="button"
                      size="lg"
                      variant={
                        activeOrder.status === "driver_assigned"
                          ? "default"
                          : "success"
                      }
                      className="w-full"
                      disabled={updatingStep}
                      onClick={handleAdvanceStep}
                    >
                      {updatingStep ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Memperbarui Status...
                        </>
                      ) : activeOrder.status === "driver_assigned" ? (
                        <>
                          <PackageCheck className="h-5 w-5" />
                          Langkah 1 Selesai: Barang Sudah Saya Ambil di Toko
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-5 w-5" />
                          Langkah 2 Selesai: Pesanan Sudah Diterima Pelanggan
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Right 5 Columns: Interactive Item Checklist + Earning Breakdown */}
              <div className="lg:col-span-5 space-y-5">
                <Card className="bg-white">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Package className="h-4 w-4 text-olive-600" />
                      Checklist Barang Belanjaan ({activeOrder.items.length})
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      Centang barang saat memeriksa bersama penjual di toko
                      kelontong.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {activeOrder.items.map((item, idx) => {
                      const checked = Boolean(checkedItems[idx]);
                      return (
                        <label
                          key={idx}
                          className={cn(
                            "flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 text-sm transition-colors",
                            checked
                              ? "border-brand-success/40 bg-brand-success/10"
                              : "border-border bg-cream-100/50 hover:bg-cream-100"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedItems((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className="h-4 w-4 rounded border-border accent-olive-600"
                            />
                            <span
                              className={cn(
                                "font-medium truncate",
                                checked && "line-through text-muted-foreground"
                              )}
                            >
                              {item.name}
                            </span>
                          </div>
                          <Badge variant="secondary" className="shrink-0">
                            x{item.qty}
                          </Badge>
                        </label>
                      );
                    })}
                  </CardContent>
                </Card>

                <Card className="bg-white">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">
                      Rincian Upah Misi Ini
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tarif Ongkir Pelanggan</span>
                      <span className="font-medium text-forest-900">
                        {formatRupiah(activeOrder.deliveryFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Komisi Platform ({SITE_CONFIG.defaultFees.commissionPercent}%)</span>
                      <span className="font-medium text-brand-danger">
                        -{formatRupiah(activeOrder.commissionAmount)}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center font-heading text-base font-extrabold">
                      <span>Upah Bersih Diterima</span>
                      <span className="text-brand-success">
                        +{formatRupiah(activeOrder.netEarning)}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground pt-1 flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-olive-600 shrink-0" />
                      Pesanan sudah dibayar non-tunai (QRIS / E-Wallet). Anda
                      tidak perlu menagih uang tunai ke pelanggan.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          ) : !isOnline ? (
            <EmptyState
              variant="orders"
              title="Status Anda Masih Offline"
              description="Aktifkan sakelar Online di halaman Beranda Driver untuk melihat dan mengambil pesanan toko kelontong."
            />
          ) : availableOrders.length === 0 ? (
            <EmptyState
              variant="orders"
              title="Belum ada misi aktif saat ini"
              description="Klik tombol Tambah Pesanan Simulasi di kanan atas untuk mencoba alur pengantaran baru."
              action={
                <Button
                  type="button"
                  onClick={() => {
                    spawnSampleOrdersLocal();
                    toast.success("Pesanan simulasi baru siap diambil!");
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Tambah Pesanan Simulasi
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {availableOrders.map((order) => (
                <Card
                  key={order.id}
                  className="overflow-hidden bg-white flex flex-col justify-between hover-lift"
                >
                  <div>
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
                      <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-transparent to-transparent" />
                      <div className="absolute left-3 top-3">
                        <span className="rounded-full bg-forest-900/90 px-2.5 py-1 font-mono text-xs font-bold text-cream-100">
                          {order.orderNumber}
                        </span>
                      </div>
                      <div className="absolute right-3 bottom-3 rounded-xl bg-white px-2.5 py-1 shadow-brand-xs">
                        <p className="font-heading text-sm font-extrabold text-brand-success">
                          +{formatRupiah(order.netEarning)}
                        </p>
                      </div>
                      <div className="absolute left-3 bottom-3 right-28">
                        <h3 className="font-heading text-base font-bold text-cream-100 truncate">
                          {order.merchantName}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 space-y-2.5 text-xs">
                      <p className="flex items-start gap-2">
                        <Store className="h-3.5 w-3.5 text-olive-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Ambil:</strong> {order.merchantAddress}
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin className="h-3.5 w-3.5 text-brand-success shrink-0 mt-0.5" />
                        <span>
                          <strong>Antar:</strong> {order.deliveryLabel} (
                          {formatDistanceKm(order.distanceKm)})
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <Button
                      type="button"
                      className="w-full"
                      onClick={() => handleClaim(order.id)}
                    >
                      <Bike className="h-4 w-4" />
                      Ambil Pesanan Ini
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: COMPLETED DELIVERIES HISTORY */}
        <TabsContent value="history" className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Cari kode pesanan, nama toko, atau tujuan..."
              className="pl-10 bg-white"
            />
          </div>

          {filteredHistory.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Riwayat pengantaran belum ditemukan"
              description="Semua pengantaran yang telah selesai akan tercatat lengkap di halaman ini."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredHistory.map((done) => (
                <Card
                  key={done.id}
                  className="overflow-hidden bg-white hover-lift"
                >
                  <CardContent className="p-4 flex gap-4 items-start">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-cream-200">
                      <SafeImage
                        src={
                          done.merchantCoverUrl ??
                          MEDIA.merchants.kelontongPadamara.cover.src
                        }
                        alt={done.merchantName}
                        fill
                        sizes="64px"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-cream-200 px-2 py-0.5 font-mono text-xs font-bold text-forest-900">
                          {done.orderNumber}
                        </span>
                        <Badge variant="success">
                          +{formatRupiah(done.netEarning)}
                        </Badge>
                      </div>
                      <h3 className="font-heading text-sm font-bold text-forest-900 truncate">
                        {done.merchantName} → {done.deliveryLabel}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Selesai: {formatDateID(done.completedAt ?? done.createdAt)} ·{" "}
                        {formatDistanceKm(done.distanceKm)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
