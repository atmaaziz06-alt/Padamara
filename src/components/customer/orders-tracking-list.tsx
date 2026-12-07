"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Copy,
  MapPin,
  PackageCheck,
  PackageSearch,
  QrCode,
  RotateCcw,
  Store,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  isOrderInProgress,
  useOrdersStore,
  type CustomerOrderDTO,
} from "@/stores/orders-store";
import { cn, formatDateID, formatRupiah } from "@/lib/utils";
import type { OrderStatus } from "@/types/database.types";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; stepIndex: number; badgeVariant: "default" | "secondary" | "accent" | "success" | "warning" | "danger" | "info" }
> = {
  pending_payment: {
    label: "Menunggu Pembayaran",
    stepIndex: 0,
    badgeVariant: "warning",
  },
  paid: {
    label: "Menunggu Konfirmasi Toko",
    stepIndex: 1,
    badgeVariant: "info",
  },
  accepted: {
    label: "Diterima Toko",
    stepIndex: 2,
    badgeVariant: "accent",
  },
  preparing: {
    label: "Sedang Disiapkan",
    stepIndex: 3,
    badgeVariant: "warning",
  },
  ready: {
    label: "Siap Diambil Driver",
    stepIndex: 4,
    badgeVariant: "accent",
  },
  driver_assigned: {
    label: "Driver Menuju Toko",
    stepIndex: 5,
    badgeVariant: "info",
  },
  picked_up: {
    label: "Sedang Diantar ke Lokasimu",
    stepIndex: 6,
    badgeVariant: "success",
  },
  delivered: {
    label: "Pesanan Selesai",
    stepIndex: 7,
    badgeVariant: "success",
  },
  cancelled: {
    label: "Dibatalkan",
    stepIndex: 0,
    badgeVariant: "danger",
  },
};

export function OrderCardItem({ order }: { order: CustomerOrderDTO }) {
  const meta = ORDER_STATUS_META[order.status];
  const active = isOrderInProgress(order.status);
  const progressPct = active
    ? Math.min(100, Math.max(14, Math.round((meta.stepIndex / 7) * 100)))
    : order.status === "delivered"
      ? 100
      : 0;

  const copyOrderCode = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      toast.success(`Kode pesanan ${order.orderNumber} disalin!`);
    } catch {
      toast.info(`Kode Pesanan: ${order.orderNumber}`);
    }
  };

  return (
    <Card className="overflow-hidden hover-lift border-border/85">
      <CardContent className="p-4 sm:p-5 space-y-4">
        {/* Top Row: Order Code + Live Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-cream-300/80 px-2.5 py-1 font-mono text-xs font-bold text-forest-900">
              {active && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-olive-600 opacity-75 animate-pulse-ring" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-olive-600" />
                </span>
              )}
              Kode: {order.orderNumber}
            </span>
            <button
              type="button"
              onClick={copyOrderCode}
              aria-label={`Salin kode pesanan ${order.orderNumber}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-cream-200 hover:text-forest-900 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>

          <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
        </div>

        {/* Store & Items Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="font-heading text-base font-bold text-forest-900 flex items-center gap-1.5">
              <Store className="h-4 w-4 text-olive-600 shrink-0" />
              <span className="truncate">{order.merchantName}</span>
            </p>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {order.items.map((i) => `${i.qty}x ${i.name}`).join(" · ")}
            </p>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3 text-olive-600 shrink-0" />
              Tujuan: <strong className="text-forest-900">{order.deliveryLabel}</strong> ·{" "}
              {formatDateID(order.createdAt)}
            </p>
          </div>

          <div className="sm:text-right shrink-0 space-y-1">
            <p className="font-heading text-base font-extrabold text-olive-600">
              {formatRupiah(order.total)}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-0.5 text-[10px] font-semibold text-forest-900">
              {order.paymentMethod === "qris" ? (
                <>
                  <QrCode className="h-3 w-3 text-olive-600" />
                  QRIS
                </>
              ) : (
                <>
                  <Wallet className="h-3 w-3 text-olive-600" />
                  TF {order.ewalletChannel ?? "E-Wallet"}
                </>
              )}
            </span>
          </div>
        </div>

        {/* Visual Progress Bar for Active Orders */}
        {active && (
          <div className="space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-olive-600 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Tahap {meta.stepIndex} dari 7</span>
              {order.driverName && (
                <span className="font-medium text-forest-900">
                  Driver: {order.driverName}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Footer CTA */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60">
          <span className="text-xs text-muted-foreground">
            {order.items.reduce((s, i) => s + i.qty, 0)} produk
          </span>

          <div className="flex items-center gap-2">
            {!active && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/toko/${order.merchantSlug}`}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Beli Lagi
                </Link>
              </Button>
            )}
            <Button
              variant={active ? "default" : "secondary"}
              size="sm"
              asChild
            >
              <Link href={`/orders/${order.id}`}>
                {active ? "Lacak Pesanan" : "Lihat Detail"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function OrdersTrackingList({
  serverOrders,
  isDemoMode,
  defaultTab = "active",
  embedded = false,
}: {
  serverOrders?: CustomerOrderDTO[];
  isDemoMode: boolean;
  defaultTab?: "active" | "history";
  embedded?: boolean;
}) {
  const { orders, hydrateServerOrders } = useOrdersStore();
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setHydrated(true);
    if (!isDemoMode && serverOrders && serverOrders.length > 0) {
      hydrateServerOrders(serverOrders);
    }
  }, [isDemoMode, serverOrders, hydrateServerOrders]);

  const activeOrders = React.useMemo(
    () => (hydrated ? orders.filter((o) => isOrderInProgress(o.status)) : []),
    [hydrated, orders]
  );

  const historyOrders = React.useMemo(
    () => (hydrated ? orders.filter((o) => !isOrderInProgress(o.status)) : []),
    [hydrated, orders]
  );

  return (
    <div className={cn("space-y-6 animate-fade-up", !embedded && "container py-6 max-w-4xl")}>
      {!embedded && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-forest-900 flex items-center gap-2">
              <PackageSearch className="h-6 w-6 text-olive-600" />
              Lacak Pesanan Saya
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Pantau daftar pesanan yang sedang diproses beserta kode pesanan
              dan posisi pengantaran.
            </p>
          </div>
          {activeOrders.length > 0 && (
            <Badge variant="accent" className="self-start sm:self-auto px-3 py-1">
              <Clock className="h-3.5 w-3.5" />
              {activeOrders.length} Sedang Diproses
            </Badge>
          )}
        </div>
      )}

      <Tabs defaultValue={defaultTab} className="space-y-4">
        <TabsList className="w-full sm:w-auto justify-start">
          <TabsTrigger value="active" className="gap-2">
            <Clock className="h-4 w-4" />
            Sedang Diproses ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <PackageCheck className="h-4 w-4" />
            Riwayat Selesai ({historyOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {!hydrated ? (
            <div className="space-y-3">
              <div className="h-36 animate-pulse rounded-2xl bg-cream-200" />
              <div className="h-36 animate-pulse rounded-2xl bg-cream-200" />
            </div>
          ) : activeOrders.length === 0 ? (
            <EmptyState
              variant="orders"
              title="Tidak ada pesanan yang sedang diproses"
              description="Pesanan aktif Anda beserta kode pesanan (PDM-...) akan langsung muncul di sini setelah pembayaran QRIS atau E-Wallet."
              action={
                <Button asChild>
                  <Link href="/">Mulai Belanja Sekarang</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-3.5">
              {activeOrders.map((order) => (
                <OrderCardItem key={order.id} order={order} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {!hydrated ? (
            <div className="h-36 animate-pulse rounded-2xl bg-cream-200" />
          ) : historyOrders.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Belum ada riwayat pesanan selesai"
              description="Pesanan yang telah diantar sampai tujuan atau dibatalkan akan tersimpan di tab ini."
            />
          ) : (
            <div className="space-y-3.5">
              {historyOrders.map((order) => (
                <OrderCardItem key={order.id} order={order} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
