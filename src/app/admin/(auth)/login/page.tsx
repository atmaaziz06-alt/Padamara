import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { Logo } from "@/components/shared/logo";
import { RolePortalSwitcher } from "@/components/shared/role-portal-switcher";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Masuk Admin",
  description: "Portal autentikasi khusus administrator PADAMARA.",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-cream-200 flex flex-col justify-between px-4 py-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/70 hover:text-forest-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>
      </div>

      <div className="mx-auto my-8 w-full max-w-md space-y-6">
        <Card className="overflow-hidden border-forest-900/15 shadow-brand-lg">
          {/* Executive Forest Accent Header */}
          <div className="bg-forest-900 px-6 py-6 text-center text-cream-100 space-y-3">
            <div className="flex justify-center">
              <Logo variant="full" tone="light" size="sm" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cream-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Akses Terbatas Administrator
            </div>
          </div>

          <CardContent className="p-6 sm:p-8 space-y-6 bg-white">
            <div className="space-y-1 text-center">
              <h1 className="font-heading text-xl font-bold text-forest-900">
                Masuk Panel Admin
              </h1>
              <p className="text-xs text-muted-foreground">
                Kurasi menu, verifikasi mitra toko & driver mahasiswa, serta
                kendali operasional.
              </p>
            </div>

            <React.Suspense
              fallback={
                <div className="h-44 animate-pulse rounded-xl bg-cream-200" />
              }
            >
              <AdminLoginForm />
            </React.Suspense>
          </CardContent>
        </Card>

        <RolePortalSwitcher currentRole="admin" tone="light" />
      </div>

      <div className="mx-auto w-full max-w-md text-center text-xs text-muted-foreground">
        PADAMARA Internal Operations
      </div>
    </div>
  );
}

