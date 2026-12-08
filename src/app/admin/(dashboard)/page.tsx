"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  CheckSquare,
  ShoppingBag,
  Store,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SITE_CONFIG } from "@/config/site";
import { formatRupiah } from "@/lib/utils";
import { DEMO_CATALOG_MERCHANTS } from "@/lib/catalog-data";
import { BUILTIN_DEMO_ACCOUNTS } from "@/lib/demo-auth";
import { useOrdersStore } from "@/stores/orders-store";
import { useDriverStore } from "@/stores/driver-store";

export default function AdminOverviewPage() {
  const orders = useOrdersStore((state) => state.orders);
  const isDriverOnline = useDriverStore((state) => state.isOnline);
  const activeDriverOrder = useDriverStore((state) => state.activeOrder);
  const activeOrders = orders.filter(
    (order) => order.status !== "delivered" && order.status !== "cancelled"
  ).length;
  const gmv = orders
    .filter((order) => order.status === "delivered")
    .reduce((total, order) => total + order.total, 0);
  const openMerchants = DEMO_CATALOG_MERCHANTS.filter(
    (merchant) => merchant.is_open
  ).length;
  const demoDrivers = BUILTIN_DEMO_ACCOUNTS.filter(
    (account) => account.role === "driver"
  );
  const onlineDrivers = isDriverOnline
    ? demoDrivers.filter((driver) => driver.isVerified).length
    : 0;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Ringkasan Admin
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Pantau antrean persetujuan, transaksi harian, dan kesehatan ekosistem kampus.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/approvals">
            <CheckSquare className="h-4 w-4" />
            Buka Antrean Persetujuan
          </Link>
        </Button>
      </div>

      {/* KPI Row */}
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
              {orders.length}
            </p>
            <p className="text-xs text-brand-success font-medium mt-1">
              96% selesai tepat waktu
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              GMV Hari Ini
              <TrendingUp className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {formatRupiah(gmv)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Komisi platform {SITE_CONFIG.defaultFees.commissionPercent}%
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              Mitra & Driver Aktif
              <Store className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {openMerchants} / {demoDrivers.length}
            </p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
              <Bike className="h-3.5 w-3.5 text-olive-600" />
              {openMerchants} toko buka · {onlineDrivers} driver online
            </p>
          </CardContent>
        </Card>

        <Card className="border-olive-600/30 bg-cream-300/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-olive-600 flex items-center justify-between">
              Operasional Aktif
              <CheckSquare className="h-4 w-4 text-olive-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {activeOrders}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {activeOrders} pesanan aktif · {activeDriverOrder ? "1 pengantaran berjalan" : "Tidak ada pengantaran"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Antrean Persetujuan Terbaru</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Buka antrean aktual untuk meninjau dan menyetujui produk, mitra
              toko, serta driver.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/approvals">
              Kelola Semua
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/admin/approvals">
              Buka antrean dan tinjau
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

