"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { loginWithRoleAction } from "@/app/actions/auth";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";

export function AdminLoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/admin";
  const urlError = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(
    urlError === "role_mismatch"
      ? "Akun ini tidak terdaftar sebagai Admin."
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
      const result = await loginWithRoleAction("admin", {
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
          <Label htmlFor="admin-email">Email Admin</Label>
          <Input
            id="admin-email"
            type="email"
            autoComplete="email"
            placeholder="admin@padamara.id"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="admin-password">Kata Sandi</Label>
          <PasswordInput
            id="admin-password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi admin"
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
              Memverifikasi Akses...
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              Masuk Panel Admin
            </>
          )}
        </Button>
      </form>

      <div className="rounded-xl border border-border bg-cream-200/70 p-3 text-center text-xs text-muted-foreground">
        Portal khusus administrator. Pendaftaran mandiri tidak tersedia; akun
        admin ditetapkan secara manual oleh pengelola sistem.
      </div>
    </div>
  );
}

