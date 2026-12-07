"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Clock,
  Loader2,
  MapPin,
  Save,
  Store,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { updateMerchantProfileAction } from "@/app/actions/merchant";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MEDIA } from "@/config/media";
import {
  DEFAULT_OPENING_HOURS,
  DEMO_STORAGE_KEYS,
  STORE_COVER_PRESETS,
  STORE_LOGO_PRESETS,
  type MerchantProfileDTO,
  type OpeningHoursMap,
} from "@/lib/merchant-demo-data";
import { MERCHANT_CATEGORY_OPTIONS } from "@/lib/validators/auth";
import { merchantProfileSchema } from "@/lib/validators/merchant";

const DAYS_ID: Array<{ key: keyof OpeningHoursMap; label: string }> = [
  { key: "monday", label: "Senin" },
  { key: "tuesday", label: "Selasa" },
  { key: "wednesday", label: "Rabu" },
  { key: "thursday", label: "Kamis" },
  { key: "friday", label: "Jumat" },
  { key: "saturday", label: "Sabtu" },
  { key: "sunday", label: "Minggu" },
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

export function MerchantProfileEditor({
  initialProfile,
  isDemoMode,
}: {
  initialProfile: MerchantProfileDTO;
  isDemoMode: boolean;
}) {
  const router = useRouter();

  const [name, setName] = React.useState(initialProfile.name);
  const [category, setCategory] = React.useState(initialProfile.category);
  const [address, setAddress] = React.useState(initialProfile.address);
  const [description, setDescription] = React.useState(
    initialProfile.description
  );
  const [isOpen, setIsOpen] = React.useState(initialProfile.is_open);

  const [coverUrl, setCoverUrl] = React.useState(
    initialProfile.cover_url ?? MEDIA.merchants.kelontongPadamara.cover.src
  );
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [coverPreview, setCoverPreview] = React.useState(
    initialProfile.cover_url ?? MEDIA.merchants.kelontongPadamara.cover.src
  );

  const [logoUrl, setLogoUrl] = React.useState(
    initialProfile.logo_url ?? MEDIA.merchants.kelontongPadamara.logo.src
  );
  const [logoFile, setLogoFile] = React.useState<File | null>(null);
  const [logoPreview, setLogoPreview] = React.useState(
    initialProfile.logo_url ?? MEDIA.merchants.kelontongPadamara.logo.src
  );

  const [openingHours, setOpeningHours] = React.useState<OpeningHoursMap>(
    initialProfile.opening_hours ?? DEFAULT_OPENING_HOURS
  );

  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Hydrate saved demo profile from localStorage
  React.useEffect(() => {
    if (!isDemoMode) return;
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.profile);
      if (saved) {
        const parsed = JSON.parse(saved) as MerchantProfileDTO;
        setName(parsed.name);
        setCategory(parsed.category);
        setAddress(parsed.address);
        setDescription(parsed.description);
        setIsOpen(parsed.is_open);
        if (parsed.cover_url) {
          setCoverUrl(parsed.cover_url);
          setCoverPreview(parsed.cover_url);
        }
        if (parsed.logo_url) {
          setLogoUrl(parsed.logo_url);
          setLogoPreview(parsed.logo_url);
        }
        if (parsed.opening_hours) {
          setOpeningHours(parsed.opening_hours);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, [isDemoMode]);

  const handleImageSelect = async (
    kind: "cover" | "logo",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Format gambar harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (kind === "cover") {
        setCoverFile(file);
        setCoverPreview(dataUrl);
      } else {
        setLogoFile(file);
        setLogoPreview(dataUrl);
      }
    } catch {
      setFormError("Gagal membaca file gambar.");
    }
  };

  const updateDayHour = (
    day: keyof OpeningHoursMap,
    field: "open" | "close" | "closed",
    value: string | boolean
  ) => {
    setOpeningHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsed = merchantProfileSchema.safeParse({
      name,
      category,
      address,
      description,
      isOpen,
      coverUrl,
      logoUrl,
    });

    if (!parsed.success) {
      setFormError(
        parsed.error.errors[0]?.message ?? "Periksa kembali profil toko Anda."
      );
      return;
    }

    setSaving(true);
    try {
      if (isDemoMode) {
        const updatedProfile: MerchantProfileDTO = {
          ...initialProfile,
          name: parsed.data.name,
          category: parsed.data.category,
          address: parsed.data.address,
          description: parsed.data.description,
          is_open: isOpen,
          cover_url: coverFile ? coverPreview : coverUrl,
          logo_url: logoFile ? logoPreview : logoUrl,
          opening_hours: openingHours,
        };
        try {
          localStorage.setItem(
            DEMO_STORAGE_KEYS.profile,
            JSON.stringify(updatedProfile)
          );
        } catch {
          // Ignore quota error
        }
        toast.success("Foto toko, deskripsi, dan profil berhasil diperbarui!");
        return;
      }

      const formData = new FormData();
      formData.set("name", parsed.data.name);
      formData.set("category", parsed.data.category);
      formData.set("address", parsed.data.address);
      formData.set("description", parsed.data.description);
      formData.set("isOpen", String(isOpen));
      formData.set("coverUrl", coverUrl);
      formData.set("logoUrl", logoUrl);
      formData.set("openingHours", JSON.stringify(openingHours));
      if (coverFile) formData.set("coverFile", coverFile);
      if (logoFile) formData.set("logoFile", logoFile);

      const res = await updateMerchantProfileAction(formData);
      if (!res.success) {
        setFormError(res.error ?? "Gagal menyimpan profil toko.");
        toast.error(res.error ?? "Gagal menyimpan profil toko.");
        return;
      }

      toast.success(res.message ?? "Profil toko diperbarui!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const categoryLabel =
    MERCHANT_CATEGORY_OPTIONS.find((c) => c.value === category)?.label ??
    category;

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-heading text-2xl font-bold text-forest-900">
          Profil, Foto & Deskripsi Toko
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Ubah foto sampul, logo toko, nama, deskripsi, alamat, dan jam buka toko
          kelontong Anda.
        </p>
      </div>

      {/* Live Storefront Preview Card */}
      <Card className="overflow-hidden border-olive-600/20 shadow-brand-md">
        <div className="relative h-44 sm:h-56 w-full bg-cream-200">
          {coverPreview.startsWith("data:") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPreview}
              alt="Pratinjau foto sampul toko"
              className="h-full w-full object-cover"
            />
          ) : (
            <SafeImage
              src={coverPreview}
              alt="Pratinjau foto sampul toko"
              fill
              sizes="(max-width: 1024px) 100vw, 900px"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-900/20 to-transparent" />
          <div className="absolute right-4 top-4 flex items-center gap-2">
            <Badge
              variant={isOpen ? "success" : "secondary"}
              className="bg-white/95 backdrop-blur-sm"
            >
              {isOpen ? "Toko Buka" : "Toko Tutup"}
            </Badge>
            <Badge className="bg-forest-900/90 text-cream-100 border-0">
              Pratinjau Tampilan Pelanggan
            </Badge>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex items-end gap-4">
            <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-brand-md">
              {logoPreview.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Pratinjau logo toko"
                  className="h-full w-full object-cover"
                />
              ) : (
                <SafeImage
                  src={logoPreview}
                  alt="Pratinjau logo toko"
                  fill
                  sizes="80px"
                />
              )}
            </div>
            <div className="min-w-0 text-cream-100 pb-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg sm:text-xl font-extrabold truncate">
                  {name || "Nama Toko Kelontong"}
                </h2>
                <span className="rounded-full bg-cream-300/90 px-2.5 py-0.5 text-[11px] font-semibold text-forest-900">
                  {categoryLabel}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs text-cream-100/85 line-clamp-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {address || "Alamat toko belum diisi"}
              </p>
            </div>
          </div>
        </div>
        <CardContent className="p-4 sm:p-5 bg-white">
          <p className="text-sm text-forest-900/85 leading-relaxed">
            {description || "Deskripsi toko akan tampil di sini..."}
          </p>
        </CardContent>
      </Card>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-brand-danger/30 bg-brand-danger/10 p-3.5 text-xs text-brand-danger"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Store Photos Editor */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cover Photo Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Camera className="h-4 w-4 text-olive-600" />
                Foto Sampul Toko
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <label
                htmlFor="store-cover-upload"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive-600/40 bg-cream-100 px-4 py-3 text-xs font-semibold text-forest-900 hover:bg-cream-200 transition-colors"
              >
                <Upload className="h-4 w-4 text-olive-600" />
                {coverFile
                  ? `Ganti Foto Sampul (${coverFile.name})`
                  : "Unggah Foto Sampul Baru (JPG/PNG/WebP)"}
                <input
                  id="store-cover-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageSelect("cover", e)}
                  className="sr-only"
                />
              </label>

              <p className="text-xs text-muted-foreground">
                Atau pilih foto sampul toko kelontong siap pakai:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {STORE_COVER_PRESETS.map((preset) => {
                  const active = !coverFile && coverUrl === preset.src;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setCoverFile(null);
                        setCoverUrl(preset.src);
                        setCoverPreview(preset.src);
                      }}
                      className={`group overflow-hidden rounded-xl border p-1 text-left transition-colors ${
                        active
                          ? "border-olive-600 bg-cream-300/70"
                          : "border-border hover:bg-cream-200/70"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
                        <SafeImage
                          src={preset.src}
                          alt={preset.label}
                          fill
                          sizes="120px"
                        />
                      </div>
                      <span className="mt-1 block truncate text-[10px] font-medium text-forest-900 px-0.5">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Logo Photo Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Store className="h-4 w-4 text-olive-600" />
                Foto Logo / Profil Toko
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <label
                htmlFor="store-logo-upload"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive-600/40 bg-cream-100 px-4 py-3 text-xs font-semibold text-forest-900 hover:bg-cream-200 transition-colors"
              >
                <Upload className="h-4 w-4 text-olive-600" />
                {logoFile
                  ? `Ganti Foto Logo (${logoFile.name})`
                  : "Unggah Foto Logo Baru (JPG/PNG/WebP)"}
                <input
                  id="store-logo-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleImageSelect("logo", e)}
                  className="sr-only"
                />
              </label>

              <p className="text-xs text-muted-foreground">
                Atau pilih foto logo toko kelontong siap pakai:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {STORE_LOGO_PRESETS.map((preset) => {
                  const active = !logoFile && logoUrl === preset.src;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setLogoFile(null);
                        setLogoUrl(preset.src);
                        setLogoPreview(preset.src);
                      }}
                      className={`group overflow-hidden rounded-xl border p-1 text-left transition-colors ${
                        active
                          ? "border-olive-600 bg-cream-300/70"
                          : "border-border hover:bg-cream-200/70"
                      }`}
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                        <SafeImage
                          src={preset.src}
                          alt={preset.label}
                          fill
                          sizes="100px"
                        />
                      </div>
                      <span className="mt-1 block truncate text-[10px] font-medium text-forest-900 px-0.5">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Store Details & Description */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Informasi & Deskripsi Toko
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="store-name">Nama Toko</Label>
                <Input
                  id="store-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Toko Kelontong Padamara"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="store-category">Kategori Utama</Label>
                <select
                  id="store-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-border bg-white px-3.5 py-2 text-sm text-forest-900 shadow-brand-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-olive-600"
                >
                  {MERCHANT_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store-address">Alamat Lengkap Toko</Label>
              <Input
                id="store-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Kampus Pusat Blok A No. 2"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="store-description">Deskripsi Toko</Label>
              <Textarea
                id="store-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ceritakan produk unggulan, jam layanan, atau promo hemat toko kelontong Anda..."
                required
              />
              <p className="text-[11px] text-muted-foreground">
                {description.length}/500 karakter · Tampil di halaman toko bagi
                pelanggan.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-border bg-cream-100/70 p-4">
              <div>
                <p className="text-sm font-semibold text-forest-900">
                  Status Operasional Toko
                </p>
                <p className="text-xs text-muted-foreground">
                  {isOpen
                    ? "Toko sedang buka dan dapat menerima pesanan baru."
                    : "Toko sedang tutup sementara."}
                </p>
              </div>
              <Switch
                checked={isOpen}
                onCheckedChange={setIsOpen}
                aria-label="Aktifkan status buka toko"
              />
            </div>
          </CardContent>
        </Card>

        {/* Daily Opening Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-olive-600" />
              Jam Operasional Harian
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {DAYS_ID.map(({ key, label }) => {
              const day = openingHours[key];
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-cream-100/40 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3 min-w-[120px]">
                    <Switch
                      checked={!day.closed}
                      onCheckedChange={(checked) =>
                        updateDayHour(key, "closed", !checked)
                      }
                      aria-label={`Toko buka hari ${label}`}
                    />
                    <span className="text-sm font-medium text-forest-900">
                      {label}
                    </span>
                  </div>

                  {day.closed ? (
                    <Badge variant="secondary">Libur / Tutup</Badge>
                  ) : (
                    <div className="flex items-center gap-2 text-xs">
                      <Input
                        type="time"
                        value={day.open}
                        onChange={(e) =>
                          updateDayHour(key, "open", e.target.value)
                        }
                        className="h-9 w-28"
                      />
                      <span className="text-muted-foreground">s/d</span>
                      <Input
                        type="time"
                        value={day.close}
                        onChange={(e) =>
                          updateDayHour(key, "close", e.target.value)
                        }
                        className="h-9 w-28"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menyimpan Profil...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Simpan Perubahan Toko
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
