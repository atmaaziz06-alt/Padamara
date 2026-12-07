import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3, CheckCircle2, ClipboardList, Store } from "lucide-react";
import { MerchantLoginForm } from "@/components/merchant/merchant-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Masuk Mitra Toko",
  description: "Portal masuk mitra kantin dan UMKM kampus PADAMARA.",
};

export default function MerchantLoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-cream-100">
      {/* Left Deep Forest Green Partner Panel */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-forest-900 text-cream-100 p-10">
        <div className="space-y-8">
          <Link href="/" className="inline-block">
            <Logo variant="full" tone="light" size="md" />
          </Link>

          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-3.5 py-1.5 text-xs font-semibold text-cream-300">
              <Store className="h-3.5 w-3.5" />
              Portal Mitra Toko & Kantin
            </span>
            <h1 className="font-heading text-3xl font-extrabold leading-tight text-cream-100">
              Kelola Pesanan Kampus Lebih Teratur & Cepat.
            </h1>
            <p className="text-sm text-cream-100/75 leading-relaxed">
              Jangkau ribuan mahasiswa di sekitar kampus dengan papan pesanan
              realtime, pengaturan stok instan, dan laporan penjualan harian.
            </p>
          </div>

          <ul className="space-y-3.5 pt-2 text-sm text-cream-100/85">
            <li className="flex items-start gap-3">
              <ClipboardList className="h-5 w-5 text-cream-300 shrink-0 mt-0.5" />
              <span>Papan pesanan langsung (Baru → Diproses → Siap Diambil)</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-cream-300 shrink-0 mt-0.5" />
              <span>Kurasi menu resmi meningkatkan kepercayaan pembeli</span>
            </li>
            <li className="flex items-start gap-3">
              <BarChart3 className="h-5 w-5 text-cream-300 shrink-0 mt-0.5" />
              <span>Pantau omzet harian & ekspor laporan penjualan CSV</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-cream-100/55">
          PADAMARA Mitra Toko · Ekosistem Kuliner Kampus
        </p>
      </aside>

      {/* Right Light Cream Form Area */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md space-y-6">
          <div className="flex justify-center lg:hidden">
            <Logo variant="full" tone="dark" size="sm" />
          </div>

          <Card className="border-border/90 shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <Badge variant="default" className="bg-forest-900 text-cream-100">
                  <Store className="h-3 w-3" />
                  Portal Mitra Toko
                </Badge>
                <h2 className="font-heading text-2xl font-bold text-forest-900">
                  Masuk ke Dashboard Toko
                </h2>
                <p className="text-sm text-muted-foreground">
                  Gunakan akun mitra toko yang telah terdaftar di PADAMARA.
                </p>
              </div>

              <React.Suspense
                fallback={
                  <div className="h-48 animate-pulse rounded-xl bg-cream-200" />
                }
              >
                <MerchantLoginForm />
              </React.Suspense>
            </CardContent>
          </Card>

          <RolePortalSwitcher currentRole="merchant" tone="light" />
        </div>

        <div className="text-center text-xs text-muted-foreground">
          Butuh bantuan verifikasi toko? Hubungi admin PADAMARA.
        </div>
      </main>
    </div>
  );
}

