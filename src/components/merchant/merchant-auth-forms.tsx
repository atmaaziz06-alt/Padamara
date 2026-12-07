"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Info, Loader2, Store } from "lucide-react";
import { toast } from "sonner";
import {
  loginWithRoleAction,
  registerMerchantAction,
} from "@/app/actions/auth";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  MERCHANT_CATEGORY_OPTIONS,
  loginSchema,
  merchantRegisterSchema,
  type LoginInput,
  type MerchantRegisterInput,
} from "@/lib/validators/auth";

export function MerchantLoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/merchant";
  const urlError = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(
    urlError === "role_mismatch"
      ? "Akun ini tidak terdaftar sebagai Mitra Toko."
      : null
  );
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await loginWithRoleAction("merchant", {
        ...values,
        next: nextPath,
      });
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-5">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-brand-danger/30 bg-brand-danger/10 p-3.5 text-xs text-brand-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="merchant-email">Email Mitra Toko</Label>
          <Input
            id="merchant-email"
            type="email"
            autoComplete="email"
            placeholder="toko@padamara.id"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="merchant-password">Kata Sandi</Label>
          <PasswordInput
            id="merchant-password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi toko"
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memverifikasi...
            </>
          ) : (
            <>
              <Store className="h-4 w-4" />
              Masuk ke Dashboard Toko
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Ingin mendaftarkan kantin atau UMKM Anda?{" "}
        <Link
          href="/merchant/register"
          className="font-semibold text-olive-600 hover:underline"
        >
          Daftar Mitra Toko
        </Link>
      </p>
    </div>
  );
}

export function MerchantRegisterForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<MerchantRegisterInput>({
    resolver: zodResolver(merchantRegisterSchema),
    defaultValues: {
      ownerName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      storeName: "",
      storeCategory: "sembako",
      storeAddress: "",
      storeDescription: "",
    },
  });

  const onSubmit = (values: MerchantRegisterInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await registerMerchantAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 rounded-xl border border-olive-600/25 bg-cream-300/70 p-3.5 text-xs text-forest-900">
        <Info className="h-4 w-4 shrink-0 text-olive-600 mt-0.5" />
        <span>
          Toko baru akan melalui <strong>verifikasi admin</strong> terlebih
          dahulu sebelum dapat menambahkan produk dan menerima pesanan.
        </span>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-brand-danger/30 bg-brand-danger/10 p-3.5 text-xs text-brand-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Section 1: Owner Account */}
        <div className="space-y-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-olive-600">
            1. Data Pemilik Akun
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="m-owner">Nama Pemilik</Label>
            <Input
              id="m-owner"
              placeholder="Contoh: Ibu Sari Wijaya"
              {...form.register("ownerName")}
            />
            {form.formState.errors.ownerName && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.ownerName.message}
              </p>
            )}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-email">Email Bisnis</Label>
              <Input
                id="m-email"
                type="email"
                placeholder="warung@contoh.id"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-phone">Nomor WhatsApp Toko</Label>
              <Input
                id="m-phone"
                type="tel"
                placeholder="0812xxxxxxxx"
                {...form.register("phone")}
              />
              {form.formState.errors.phone && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-pass">Kata Sandi</Label>
              <PasswordInput
                id="m-pass"
                placeholder="Min. 8 karakter + angka"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-confirm">Konfirmasi Sandi</Label>
              <PasswordInput
                id="m-confirm"
                placeholder="Ulangi kata sandi"
                {...form.register("confirmPassword")}
              />
              {form.formState.errors.confirmPassword && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* Section 2: Store Profile */}
        <div className="space-y-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-olive-600">
            2. Informasi Kantin / Toko
          </p>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-store-name">Nama Toko</Label>
              <Input
                id="m-store-name"
                placeholder="Contoh: Warung Nasi Padamara"
                {...form.register("storeName")}
              />
              {form.formState.errors.storeName && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.storeName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-category">Kategori Utama</Label>
              <select
                id="m-category"
                {...form.register("storeCategory")}
                className="flex h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-forest-900 shadow-brand-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-600"
              >
                {MERCHANT_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {form.formState.errors.storeCategory && (
                <p className="text-xs text-brand-danger">
                  {form.formState.errors.storeCategory.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="m-address">Alamat Lengkap Toko</Label>
            <Input
              id="m-address"
              placeholder="Contoh: Kantin Pusat Blok A No. 2, Area Kampus"
              {...form.register("storeAddress")}
            />
            {form.formState.errors.storeAddress && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.storeAddress.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="m-desc">Deskripsi Singkat Toko</Label>
            <Textarea
              id="m-desc"
              placeholder="Ceritakan menu unggulan dan keunggulan toko Anda..."
              {...form.register("storeDescription")}
            />
            {form.formState.errors.storeDescription && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.storeDescription.message}
              </p>
            )}
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengajukan Pendaftaran Toko...
            </>
          ) : (
            <>
              <Store className="h-4 w-4" />
              Ajukan Pendaftaran Mitra Toko
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Sudah terdaftar sebagai mitra?{" "}
        <Link
          href="/merchant/login"
          className="font-semibold text-olive-600 hover:underline"
        >
          Masuk ke Portal Toko
        </Link>
      </p>
    </div>
  );
}

