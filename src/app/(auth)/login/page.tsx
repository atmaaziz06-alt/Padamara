import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Utensils } from "lucide-react";
import { CustomerLoginForm } from "@/components/customer/customer-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Masuk Pelanggan",
  description: "Masuk ke akun pelanggan PADAMARA untuk memesan makanan kampus.",
};

export default function CustomerLoginPage() {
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
        {/* Left: Warm Organic Visual Showcase */}
        <div className="hidden lg:flex lg:col-span-6 flex-col items-center text-center space-y-6 pr-6">
          <div className="relative w-full max-w-[340px] aspect-[4/4.6]">
            <SafeImage
              src={MEDIA.hero.mainBanner.src}
              alt={MEDIA.hero.mainBanner.alt}
              fill
              priority
              arch
              sizes="360px"
              containerClassName="border-4 border-white shadow-brand-lg"
            />
          </div>
          <div className="space-y-2 max-w-sm">
            <Badge variant="secondary" className="px-3 py-1">
              <Utensils className="h-3.5 w-3.5 text-olive-600" />
              Portal Pelanggan Kampus
            </Badge>
            <h2 className="font-heading text-2xl font-extrabold text-forest-900">
              Hangat dari Kantin, Langsung ke Mejamu.
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Pesan makanan favorit sekitar kampus dan pantau pengantaran dari
              driver mahasiswa secara langsung.
            </p>
          </div>
        </div>

        {/* Right: Customer Login Card */}
        <div className="lg:col-span-6 mx-auto w-full max-w-md space-y-6">
          <Card className="border-border/80 shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="space-y-3 text-center">
                <div className="flex justify-center">
                  <Logo variant="full" tone="dark" size="sm" />
                </div>
                <div className="space-y-1">
                  <Badge variant="secondary">Akun Pelanggan</Badge>
                  <h1 className="font-heading text-2xl font-bold text-forest-900">
                    Selamat Datang Kembali
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Masuk untuk melanjutkan pesanan makanan kampus Anda.
                  </p>
                </div>
              </div>

              <React.Suspense
                fallback={
                  <div className="h-56 animate-pulse rounded-xl bg-cream-200" />
                }
              >
                <CustomerLoginForm />
              </React.Suspense>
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

