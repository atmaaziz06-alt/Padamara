"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowLeft,
  Bike,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  QrCode,
  Sparkles,
  Store,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ORDER_STATUS_META } from "@/components/customer/orders-tracking-list";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  isOrderInProgress,
  useOrdersStore,
} from "@/stores/orders-store";
import { cn, formatDateID, formatRupiah } from "@/lib/utils";
import type { OrderStatus } from "@/types/database.types";

const LeafletTrackingMap = dynamic(
  () => import("@/components/shared/leaflet-tracking-map"),
  {
    ssr: false,
    loading: () => (
      <div className="h-60 w-full animate-pulse rounded-2xl bg-cream-200 flex items-center justify-center text-xs text-muted-foreground">
        Memuat peta pelacakan pengantaran...
      </div>
    ),
  }
);

const TRACKING_STEPS: Array<{ status: OrderStatus; title: string; desc: string }> = [
  {
    status: "paid",
    title: "Pembayaran Terkonfirmasi",
    desc: "Pembayaran non-tunai diterima, menunggu konfirmasi toko",
  },
  {
    status: "accepted",
    title: "Pesanan Diterima Toko",
    desc: "Penjual toko kelontong telah menerima pesanan Anda",
  },
  {
    status: "preparing",
    title: "Barang Sedang Disiapkan",
    desc: "Penjual sedang mengemas barang pesanan Anda",
  },
  {
    status: "ready",
    title: "Siap Diambil Driver",
    desc: "Pesanan siap, menunggu driver mahasiswa mengambil",
  },
  {
    status: "driver_assigned",
    title: "Driver Menuju Toko",
    desc: "Driver mahasiswa sedang menuju lokasi toko kelontong",
  },
  {
    status: "picked_up",
    title: "Sedang Diantar ke Lokasimu",
    desc: "Driver sedang dalam perjalanan menuju alamat Anda",
  },
  {
    status: "delivered",
    title: "Pesanan Selesai",
    desc: "Barang telah diterima di alamat tujuan",
  },
];

export function OrderTrackingDetail({
  orderId,
  isDemoMode,
}: {
  orderId: string;
  isDemoMode: boolean;
}) {
  const { orders, advanceDemoOrderStatus, cancelOrderLocal } = useOrdersStore();
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="container py-8 max-w-4xl space-y-4">
        <div className="h-44 animate-pulse rounded-2xl bg-cream-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-cream-200" />
      </div>
    );
  }

  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="container py-8 max-w-xl animate-fade-up">
        <EmptyState
          variant="search"
          title="Pesanan tidak ditemukan"
          description="Kode pesanan mungkin tidak terdaftar di akun Anda."
          action={
            <Button asChild>
              <Link href="/orders">Kembali ke Lacak Pesanan</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const currentStepIdx = meta.stepIndex;
  const active = isOrderInProgress(order.status);
  const canCancel =
    order.status === "paid" || order.status === "pending_payment";

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      toast.success(`Kode pesanan ${order.orderNumber} disalin!`);
    } catch {
      toast.info(order.orderNumber);
    }
  };

  return (
    <div className="container py-6 max-w-4xl space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Daftar Lacak Pesanan
        </Link>

        {isDemoMode && active && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              advanceDemoOrderStatus(order.id);
              toast.success("Status pesanan diperbarui (simulasi langsung).");
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-olive-600" />
            Simulasi Tahap Berikutnya
          </Button>
        )}
      </div>

      {/* Prominent Order Code & Live Status Header */}
      <Card className="border-olive-600/30 shadow-brand-md overflow-hidden">
        <div className="bg-forest-900 px-5 py-4 text-cream-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-cream-100/70">
              Kode Pesanan Resmi
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-mono text-lg sm:text-xl font-extrabold tracking-wide text-cream-300">
                {order.orderNumber}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 rounded-lg bg-forest-700 px-2.5 py-1 text-xs font-medium text-cream-100 hover:bg-olive-600 transition-colors"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin
              </button>
            </div>
          </div>

          <div aria-live="polite">
            <Badge
              variant={meta.badgeVariant}
              className="px-3 py-1 text-xs bg-cream-100 text-forest-900 border-0"
            >
              {meta.label}
            </Badge>
          </div>
        </div>

        <CardContent className="p-5 space-y-5">
          {/* Interactive Route Map */}
          <LeafletTrackingMap
            merchantLat={order.merchantLat}
            merchantLng={order.merchantLng}
            merchantName={order.merchantName}
            deliveryLat={order.deliveryLat}
            deliveryLng={order.deliveryLng}
            deliveryLabel={order.deliveryLabel}
            driverLat={order.driverLat}
            driverLng={order.driverLng}
          />

          {/* Driver Card (when assigned) */}
          {order.driverName && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-olive-600/30 bg-cream-300/45 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-900 text-cream-100">
                  <Bike className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-heading text-sm font-bold text-forest-900">
                    {order.driverName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Driver Mahasiswa · {order.driverStudentId ?? "Terverifikasi"}
                  </p>
                </div>
              </div>

              {order.driverPhone && (
                <Button size="sm" variant="accent" asChild>
                  <a
                    href={`https://wa.me/${order.driverPhone}?text=${encodeURIComponent(`Halo Kak ${order.driverName}, saya pelanggan PADAMARA untuk kode pesanan ${order.orderNumber}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Hubungi WhatsApp
                  </a>
                </Button>
              )}
            </div>
          )}

          {/* Vertical Stepper */}
          {order.status === "cancelled" ? (
            <div className="rounded-2xl border border-brand-danger/30 bg-brand-danger/10 p-4 text-sm text-brand-danger flex items-center gap-2.5">
              <XCircle className="h-5 w-5 shrink-0" />
              <span>Pesanan ini telah dibatalkan.</span>
            </div>
          ) : (
            <ol className="space-y-3 pt-1">
              {TRACKING_STEPS.map((step, index) => {
                const stepNumber = index + 1;
                const isDone = currentStepIdx > stepNumber || order.status === "delivered";
                const isCurrent =
                  currentStepIdx === stepNumber && order.status !== "delivered";
                return (
                  <li key={step.status} className="flex items-start gap-3.5">
                    <span
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                        isDone
                          ? "bg-brand-success text-cream-100"
                          : isCurrent
                            ? "bg-forest-900 text-cream-100 ring-4 ring-olive-600/20"
                            : "bg-cream-200 text-muted-foreground"
                      )}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5" /> : stepNumber}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-sm font-semibold",
                          isDone || isCurrent
                            ? "text-forest-900"
                            : "text-muted-foreground"
                        )}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* Order & Payment Summary */}
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Store className="h-4 w-4 text-olive-600" />
              {order.merchantName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="text-forest-900">
                  <strong>{item.qty}x</strong> {item.name}
                </span>
                <span className="font-medium text-forest-900 shrink-0">
                  {formatRupiah(item.price * item.qty)}
                </span>
              </div>
            ))}
            <Separator />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Ongkos Kirim</span>
              <span>{formatRupiah(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Biaya Layanan</span>
              <span>{formatRupiah(order.serviceFee)}</span>
            </div>
            <div className="flex justify-between font-heading text-base font-extrabold text-forest-900 pt-1">
              <span>Total Dibayar</span>
              <span className="text-olive-600">{formatRupiah(order.total)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-olive-600" />
              Info Pengantaran & Pembayaran
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <p className="text-muted-foreground">Tujuan Pengantaran</p>
              <p className="font-semibold text-sm text-forest-900 mt-0.5">
                {order.deliveryLabel}
              </p>
              <p className="text-forest-900/80 mt-0.5">{order.deliveryAddress}</p>
              <a
                href={`https://www.google.com/maps?q=${order.deliveryLat},${order.deliveryLng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-semibold text-olive-600 hover:underline"
              >
                Buka Titik di Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Metode Pembayaran</span>
              <span className="inline-flex items-center gap-1 font-semibold text-forest-900">
                {order.paymentMethod === "qris" ? (
                  <>
                    <QrCode className="h-3.5 w-3.5 text-olive-600" />
                    QRIS (Lunas)
                  </>
                ) : (
                  <>
                    <Wallet className="h-3.5 w-3.5 text-olive-600" />
                    Transfer {order.ewalletChannel ?? "E-Wallet"} (Lunas)
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Waktu Pemesanan</span>
              <span className="font-medium text-forest-900">
                {formatDateID(order.createdAt)}
              </span>
            </div>

            {canCancel && (
              <div className="pt-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    cancelOrderLocal(order.id);
                    toast.info(`Pesanan ${order.orderNumber} dibatalkan.`);
                  }}
                >
                  Batalkan Pesanan (Sebelum Diterima Toko)
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

