import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  Clock,
  GraduationCap,
  Wallet,
} from "lucide-react";
import { DriverLoginForm } from "@/components/driver/driver-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Masuk Driver Mahasiswa",
  description: "Masuk ke portal mitra driver mahasiswa PADAMARA.",
};

export default function DriverLoginPage() {
  return (
    <div className="min-h-screen bg-paper-grain flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda Pelanggan
        </Link>
      </div>

      <div className="mx-auto my-6 grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Bright Campus Driver Showcase */}
        <div className="hidden lg:flex lg:col-span-6 flex-col space-y-6 pr-6">
          <div className="relative w-full max-w-[330px] aspect-[4/4.4] animate-float-gentle">
            <SafeImage
              src={MEDIA.drivers.driver1.src}
              alt="Mitra Driver Mahasiswa PADAMARA"
              fill
              priority
              arch
              sizes="340px"
              containerClassName="border-4 border-white shadow-brand-lg"
            />
            <div className="absolute -bottom-3 left-4 right-4 rounded-2xl bg-white p-3.5 shadow-brand-md border border-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cream-300 text-olive-600">
                  <Wallet className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold text-forest-900">
                    Cair Instan ke E-Wallet
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    DANA · GoPay · OVO · ShopeePay
                  </p>
                </div>
              </div>
              <Badge variant="success">Fleksibel</Badge>
            </div>
          </div>

          <div className="space-y-3 pt-2 max-w-md">
            <Badge variant="secondary" className="px-3 py-1">
              <Bike className="h-3.5 w-3.5 text-olive-600" />
              Mitra Pengantar Mahasiswa
            </Badge>
            <h2 className="font-heading text-2xl font-extrabold text-forest-900">
              Tambah Penghasilan di Sela Jadwal Kuliah.
            </h2>
            <ul className="space-y-2 text-sm text-forest-900/80">
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-olive-600 shrink-0" />
                Bebas atur jam Online & Offline sesuai jadwal kelas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Jarak antar dekat hanya di sekitar kampus & kos
              </li>
              <li className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-olive-600 shrink-0" />
                Komunitas eksklusif mahasiswa ber-KTM aktif
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Crisp White Login Card */}
        <div className="lg:col-span-6 mx-auto w-full max-w-md space-y-6">
          <Card className="border-border/85 bg-white shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2.5 text-center">
                <div className="flex justify-center">
                  <Logo variant="full" tone="dark" size="sm" />
                </div>
                <Badge variant="accent">
                  <Bike className="h-3 w-3" />
                  Portal Driver Mahasiswa
                </Badge>
                <h1 className="font-heading text-2xl font-bold text-forest-900">
                  Masuk Akun Driver
                </h1>
                <p className="text-sm text-muted-foreground">
                  Mulai ambil misi pengantaran toko kelontong sekitar kampus.
                </p>
              </div>

              <React.Suspense
                fallback={
                  <div className="h-52 animate-pulse rounded-xl bg-cream-200" />
                }
              >
                <DriverLoginForm />
              </React.Suspense>
            </CardContent>
          </Card>

          <RolePortalSwitcher currentRole="driver" tone="light" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl text-center text-xs text-muted-foreground">
        PADAMARA — Mitra Driver Mahasiswa Kampus
      </div>
    </div>
  );
}
