import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";
import { DriverRegisterForm } from "@/components/driver/driver-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MEDIA } from "@/config/media";

export const metadata: Metadata = {
  title: "Daftar Driver Mahasiswa",
  description:
    "Daftar menjadi driver mahasiswa PADAMARA dengan NIM dan foto KTM.",
};

export default function DriverRegisterPage() {
  return (
    <div className="min-h-screen bg-paper-grain flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/driver/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Login Driver
        </Link>
      </div>

      <div className="mx-auto my-6 grid w-full max-w-5xl gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Benefits Column */}
        <div className="hidden lg:flex lg:col-span-5 flex-col space-y-6 pr-4 sticky top-10">
          <div className="relative w-full max-w-[300px] aspect-[4/4.3]">
            <SafeImage
              src={MEDIA.drivers.driver3.src}
              alt="Pendaftaran Driver Mahasiswa"
              fill
              priority
              arch
              sizes="310px"
              containerClassName="border-4 border-white shadow-brand-lg"
            />
          </div>
          <div className="space-y-3">
            <h2 className="font-heading text-2xl font-extrabold text-forest-900">
              Syarat Mudah Khusus Mahasiswa Aktif.
            </h2>
            <ul className="space-y-2.5 text-sm text-forest-900/80">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Memiliki NIM aktif & Kartu Tanda Mahasiswa (KTM)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Bisa mengantar memakai motor maupun sepeda kampus
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-olive-600 shrink-0" />
                Bonus insentif harian setiap target pengantaran tercapai
              </li>
            </ul>
          </div>
        </div>

        {/* Right Crisp White Registration Card */}
        <div className="lg:col-span-7 mx-auto w-full max-w-lg space-y-6">
          <Card className="border-border/85 bg-white shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2 text-center">
                <div className="flex justify-center">
                  <Logo variant="full" tone="dark" size="sm" />
                </div>
                <Badge variant="accent">
                  <GraduationCap className="h-3.5 w-3.5" />
                  Registrasi Driver Mahasiswa
                </Badge>
                <h1 className="font-heading text-2xl font-bold text-forest-900">
                  Gabung Jadi Mitra Driver Kampus
                </h1>
                <p className="text-sm text-muted-foreground">
                  Isi data diri, NIM, serta unggah foto KTM untuk verifikasi
                  admin.
                </p>
              </div>

              <DriverRegisterForm />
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
