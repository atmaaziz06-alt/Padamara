import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { MerchantRegisterForm } from "@/components/merchant/merchant-auth-forms";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Daftar Mitra Toko",
  description: "Daftarkan kantin atau UMKM kampus Anda menjadi mitra PADAMARA.",
};

export default function MerchantRegisterPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-cream-100">
      {/* Left Forest Brand Column */}
      <aside className="hidden lg:flex lg:col-span-4 flex-col justify-between bg-forest-900 text-cream-100 p-10">
        <div className="space-y-8">
          <Link href="/" className="inline-block">
            <Logo variant="full" tone="light" size="md" />
          </Link>

          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-3.5 py-1.5 text-xs font-semibold text-cream-300">
              <Store className="h-3.5 w-3.5" />
              Pendaftaran Mitra Baru
            </span>
            <h1 className="font-heading text-2xl font-extrabold leading-tight">
              Langkah Mudah Bergabung di PADAMARA
            </h1>
          </div>

          <ol className="space-y-4 text-sm text-cream-100/85">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream-300 text-xs font-bold text-forest-900">
                1
              </span>
              <div>
                <p className="font-semibold text-cream-100">Lengkapi Data Toko</p>
                <p className="text-xs text-cream-100/65">
                  Isi data pemilik, nama toko, alamat kampus, dan kategori.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream-300 text-xs font-bold text-forest-900">
                2
              </span>
              <div>
                <p className="font-semibold text-cream-100">Verifikasi Admin</p>
                <p className="text-xs text-cream-100/65">
                  Tim admin PADAMARA meninjau dan memverifikasi toko Anda.
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cream-300 text-xs font-bold text-forest-900">
                3
              </span>
              <div>
                <p className="font-semibold text-cream-100">Unggah Menu & Jualan</p>
                <p className="text-xs text-cream-100/65">
                  Ajukan daftar menu untuk kurasi lalu mulai terima pesanan!
                </p>
              </div>
            </li>
          </ol>
        </div>

        <p className="text-xs text-cream-100/55">
          PADAMARA Mitra Toko · Ekosistem Kuliner Kampus
        </p>
      </aside>

      {/* Right Registration Workspace */}
      <main className="lg:col-span-8 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
        <div>
          <Link
            href="/merchant/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Login Mitra Toko
          </Link>
        </div>

        <div className="mx-auto my-6 w-full max-w-xl space-y-6">
          <div className="flex justify-center lg:hidden">
            <Logo variant="full" tone="dark" size="sm" />
          </div>

          <Card className="border-border/90 shadow-brand-md">
            <CardContent className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <Badge variant="default" className="bg-forest-900 text-cream-100">
                  <Store className="h-3 w-3" />
                  Registrasi Mitra Toko
                </Badge>
                <h2 className="font-heading text-2xl font-bold text-forest-900">
                  Daftarkan Toko Anda
                </h2>
                <p className="text-sm text-muted-foreground">
                  Lengkapi informasi pemilik dan profil toko untuk memulai
                  proses verifikasi.
                </p>
              </div>

              <MerchantRegisterForm />
            </CardContent>
          </Card>

          <RolePortalSwitcher currentRole="merchant" tone="light" />
        </div>

        <div className="text-center text-xs text-muted-foreground">
          PADAMARA — Portal Mitra Toko
        </div>
      </main>
    </div>
  );
}

