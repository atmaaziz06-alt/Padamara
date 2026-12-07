"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  loginWithRoleAction,
  registerCustomerAction,
} from "@/app/actions/auth";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import {
  getSupabasePublicEnv,
  isSupabaseConfigured,
} from "@/lib/supabase/env";
import {
  customerRegisterSchema,
  loginSchema,
  type CustomerRegisterInput,
  type LoginInput,
} from "@/lib/validators/auth";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function CustomerLoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/";
  const urlError = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(
    urlError === "role_mismatch"
      ? "Akun ini tidak terdaftar sebagai Pelanggan."
      : urlError === "oauth_failed"
        ? "Masuk dengan Google dibatalkan atau gagal. Silakan coba lagi."
        : null
  );
  const [isPending, startTransition] = React.useTransition();
  const [oauthLoading, setOauthLoading] = React.useState(false);
  const [googleAvailable, setGoogleAvailable] = React.useState<boolean>(true);

  React.useEffect(() => {
    const env = getSupabasePublicEnv();
    if (!env) {
      setGoogleAvailable(false);
      return;
    }
    let cancelled = false;
    fetch(`${env.url}/auth/v1/settings`, {
      headers: { apikey: env.anonKey },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { external?: { google?: boolean } } | null) => {
        if (!cancelled && data?.external && data.external.google === false) {
          setGoogleAvailable(false);
        }
      })
      .catch(() => {
        // Keep default if settings check cannot be reached
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginInput) => {
    setServerError(null);
    startTransition(async () => {
      const result = await loginWithRoleAction("customer", {
        ...values,
        next: nextPath,
      });
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      }
    });
  };

  const handleGoogleLogin = async () => {
    const env = getSupabasePublicEnv();
    if (!env || !isSupabaseConfigured()) {
      const msg =
        "Supabase belum dikonfigurasi. Lengkapi .env.local untuk mengaktifkan Google OAuth.";
      setServerError(msg);
      toast.error(msg);
      return;
    }
    try {
      setOauthLoading(true);

      // Check Supabase Auth settings first so disabled Google provider doesn't redirect to a raw JSON error page
      try {
        const settingsRes = await fetch(`${env.url}/auth/v1/settings`, {
          headers: { apikey: env.anonKey },
        });
        if (settingsRes.ok) {
          const settings = (await settingsRes.json()) as {
            external?: { google?: boolean };
          };
          if (settings.external && settings.external.google === false) {
            const msg =
              "Login Google belum diaktifkan di Supabase Dashboard (Authentication → Providers → Google). Silakan aktifkan terlebih dahulu atau masuk memakai Email & Kata Sandi.";
            setServerError(msg);
            toast.error(msg);
            setOauthLoading(false);
            return;
          }
        }
      } catch {
        // Proceed to standard OAuth flow if settings preflight cannot be reached
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setServerError(error.message);
        toast.error(error.message);
        setOauthLoading(false);
      }
    } catch {
      setServerError("Gagal memulai masuk dengan Google.");
      setOauthLoading(false);
    }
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
          <Label htmlFor="cust-email">Email</Label>
          <Input
            id="cust-email"
            type="email"
            autoComplete="email"
            placeholder="nama@mahasiswa.ac.id"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cust-password">Kata Sandi</Label>
          <PasswordInput
            id="cust-password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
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
              Memproses...
            </>
          ) : (
            "Masuk sebagai Pelanggan"
          )}
        </Button>
      </form>

      {googleAvailable && (
        <>
          <div className="relative flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-xs text-muted-foreground">atau</span>
            <Separator className="flex-1" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleLogin}
            disabled={oauthLoading}
          >
            {oauthLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Lanjutkan dengan Google
          </Button>
        </>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun pelanggan?{" "}
        <Link
          href="/register"
          className="font-semibold text-olive-600 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}

export function CustomerRegisterForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<CustomerRegisterInput>({
    resolver: zodResolver(customerRegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (values: CustomerRegisterInput) => {
    setServerError(null);
    setSuccessMsg(null);
    startTransition(async () => {
      const result = await registerCustomerAction(values);
      if (result?.error) {
        setServerError(result.error);
        toast.error(result.error);
      } else if (result?.successMessage) {
        setSuccessMsg(result.successMessage);
        toast.success(result.successMessage);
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

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-brand-success/30 bg-brand-success/10 p-3.5 text-xs text-brand-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="reg-fullname">Nama Lengkap</Label>
          <Input
            id="reg-fullname"
            placeholder="Contoh: Nadia Kusuma"
            {...form.register("fullName")}
          />
          {form.formState.errors.fullName && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.fullName.message}
            </p>
          )}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="reg-email">Email</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="nama@mahasiswa.ac.id"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-phone">Nomor WhatsApp / HP</Label>
            <Input
              id="reg-phone"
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
            <Label htmlFor="reg-password">Kata Sandi</Label>
            <PasswordInput
              id="reg-password"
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
            <Label htmlFor="reg-confirm">Konfirmasi Sandi</Label>
            <PasswordInput
              id="reg-confirm"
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

        <Button type="submit" className="w-full" size="lg" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mendaftarkan Akun...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Daftar sebagai Pelanggan
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun pelanggan?{" "}
        <Link
          href="/login"
          className="font-semibold text-olive-600 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}

