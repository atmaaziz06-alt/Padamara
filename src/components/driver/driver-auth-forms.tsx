"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Bike,
  FileImage,
  GraduationCap,
  Loader2,
  Lock,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  loginWithRoleAction,
  registerDriverAction,
} from "@/app/actions/auth";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  driverRegisterSchema,
  loginSchema,
  type DriverRegisterInput,
  type LoginInput,
} from "@/lib/validators/auth";

export function DriverLoginForm() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/driver";
  const urlError = searchParams.get("error");

  const [serverError, setServerError] = React.useState<string | null>(
    urlError === "role_mismatch"
      ? "Akun ini tidak terdaftar sebagai Driver Mahasiswa."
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
      const result = await loginWithRoleAction("driver", {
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
          <Label htmlFor="driver-email">Email Driver Mahasiswa</Label>
          <Input
            id="driver-email"
            type="email"
            autoComplete="email"
            placeholder="driver@mahasiswa.ac.id"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-brand-danger">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="driver-password">Kata Sandi</Label>
          <PasswordInput
            id="driver-password"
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

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Memproses...
            </>
          ) : (
            <>
              <Bike className="h-4 w-4" />
              Masuk Portal Driver Mahasiswa
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            form.setValue("email", "dimas.driver@mahasiswa.id");
            form.setValue("password", "Padamara123!");
            toast.info("Akun demo Driver terisi. Klik tombol Masuk.");
          }}
        >
          Isi Cepat Akun Demo (dimas.driver@mahasiswa.id)
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Mahasiswa aktif ingin tambah uang saku?{" "}
        <Link
          href="/driver/register"
          className="font-semibold text-olive-600 hover:underline"
        >
          Daftar Driver Mahasiswa
        </Link>
      </p>
    </div>
  );
}

export function DriverRegisterForm() {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [ktmFile, setKtmFile] = React.useState<File | null>(null);
  const [ktmPreview, setKtmPreview] = React.useState<string | null>(null);
  const [ktmError, setKtmError] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<DriverRegisterInput>({
    resolver: zodResolver(driverRegisterSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      studentId: "",
      university: "",
      password: "",
      confirmPassword: "",
    },
  });

  React.useEffect(() => {
    return () => {
      if (ktmPreview) URL.revokeObjectURL(ktmPreview);
    };
  }, [ktmPreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKtmError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setKtmFile(null);
      setKtmPreview(null);
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setKtmError("Format foto KTM harus JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setKtmError("Ukuran foto KTM maksimal 5 MB.");
      return;
    }

    if (ktmPreview) URL.revokeObjectURL(ktmPreview);
    setKtmFile(file);
    setKtmPreview(URL.createObjectURL(file));
  };

  const onSubmit = (values: DriverRegisterInput) => {
    setServerError(null);
    setKtmError(null);

    if (!ktmFile) {
      setKtmError("Unggah foto KTM Anda terlebih dahulu.");
      return;
    }

    const formData = new FormData();
    formData.set("fullName", values.fullName);
    formData.set("email", values.email);
    formData.set("phone", values.phone);
    formData.set("studentId", values.studentId);
    formData.set("university", values.university);
    formData.set("password", values.password);
    formData.set("confirmPassword", values.confirmPassword);
    formData.set("ktmFile", ktmFile);

    startTransition(async () => {
      const result = await registerDriverAction(formData);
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
          <Label htmlFor="d-fullname">Nama Lengkap (sesuai KTM)</Label>
          <Input
            id="d-fullname"
            placeholder="Contoh: Dimas Saputra"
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
            <Label htmlFor="d-nim">NIM / Nomor Mahasiswa</Label>
            <Input
              id="d-nim"
              placeholder="Contoh: 210678912"
              {...form.register("studentId")}
            />
            {form.formState.errors.studentId && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.studentId.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="d-univ">Universitas / Kampus</Label>
            <Input
              id="d-univ"
              placeholder="Contoh: Universitas Padamara"
              {...form.register("university")}
            />
            {form.formState.errors.university && (
              <p className="text-xs text-brand-danger">
                {form.formState.errors.university.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="d-email">Email Aktif</Label>
            <Input
              id="d-email"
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
            <Label htmlFor="d-phone">Nomor WhatsApp</Label>
            <Input
              id="d-phone"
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

        {/* Private KTM Upload Field */}
        <div className="space-y-1.5">
          <Label htmlFor="d-ktm">Foto Kartu Tanda Mahasiswa (KTM)</Label>
          <label
            htmlFor="d-ktm"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-olive-600/45 bg-cream-100/80 p-4 text-center transition-colors hover:bg-cream-200/80"
          >
            {ktmPreview ? (
              <div className="w-full space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ktmPreview}
                  alt="Pratinjau foto KTM"
                  className="mx-auto max-h-40 rounded-xl object-contain border border-border bg-white"
                />
                <p className="text-xs font-semibold text-olive-600 flex items-center justify-center gap-1.5">
                  <FileImage className="h-3.5 w-3.5" />
                  {ktmFile?.name} (Klik untuk ganti)
                </p>
              </div>
            ) : (
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-300 text-olive-600">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-forest-900">
                    Unggah Foto KTM yang Jelas
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    JPG, PNG, atau WebP · Maksimal 5 MB
                  </p>
                </div>
              </>
            )}
            <input
              id="d-ktm"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3 shrink-0 text-olive-600" />
            Disimpan aman di penyimpanan privat; hanya dilihat Anda dan admin
            verifikator.
          </p>
          {ktmError && <p className="text-xs text-brand-danger">{ktmError}</p>}
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="d-pass">Kata Sandi</Label>
            <PasswordInput
              id="d-pass"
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
            <Label htmlFor="d-confirm">Konfirmasi Sandi</Label>
            <PasswordInput
              id="d-confirm"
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

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengirim Pendaftaran & KTM...
            </>
          ) : (
            <>
              <GraduationCap className="h-4 w-4" />
              Daftar Driver Mahasiswa
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun driver?{" "}
        <Link
          href="/driver/login"
          className="font-semibold text-olive-600 hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
