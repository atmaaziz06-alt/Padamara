import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { CustomerRegisterForm } from "@/components/customer/customer-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Daftar Pelanggan",
  description: "Buat akun pelanggan PADAMARA gratis untuk pesan makanan kampus.",
};

export default function CustomerRegisterPage() {
  return (
    <div className="min-h-screen bg-paper-grain flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
      </div>

      <div className="mx-auto my-6 grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Organic Visual + Benefits */}
        <div className="hidden lg:flex lg:col-span-5 flex-col space-y-6 pr-4">
          <div className="relative w-full max-w-[300px] aspect-[4/4.4]">
            <SafeImage
              src={MEDIA.hero.promoLunch.src}
              alt={MEDIA.hero.promoLunch.alt}
              fill
              priority
              arch
              sizes="320px"
              containerClassName="border-4 border-white shadow-brand-lg"
            />
          </div>
          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-extrabold text-forest-900">
              Gabung Komunitas Kuliner Kampus.
            </h2>
            <ul className="space-y-2 text-sm text-forest-900/80">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Ongkir ramah kantong mahasiswa
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Bayar instan & aman via QRIS atau Transfer E-Wallet
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Semua menu dikurasi dan disetujui admin
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Registration Card */}
        <div className="lg:col-span-7 mx-auto w-full max-w-lg space-y-6">
          <Card className="border-border/80 shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2.5 text-center">
                <div className="flex justify-center">
                  <Logo variant="full" tone="dark" size="sm" />
                </div>
                <Badge variant="secondary">Daftar Pelanggan</Badge>
                <h1 className="font-heading text-2xl font-bold text-forest-900">
                  Buat Akun Pelanggan Baru
                </h1>
                <p className="text-sm text-muted-foreground">
                  Gratis, cepat, dan langsung siap pesan makanan di kampus.
                </p>
              </div>

              <CustomerRegisterForm />
            </CardContent>
          </Card>

          <RolePortalSwitcher currentRole="customer" tone="light" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl text-center text-xs text-muted-foreground">
        PADAMARA — Platform Antar Makanan Kampus
      </div>
    </div>
  );
}

