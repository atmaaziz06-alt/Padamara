"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  Check,
  Clock,
  Loader2,
  LogOut,
  MapPin,
  PackageCheck,
  Save,
  Settings,
  Upload,
  User,
} from "lucide-react";
import { toast } from "sonner";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import { logoutAction } from "@/app/actions/auth";
import {
  updateCustomerIdentityAction,
  updateCustomerSettingsAction,
} from "@/app/actions/profile";
import { AddressManager } from "@/components/customer/address-manager";
import { OrderCardItem } from "@/components/customer/orders-tracking-list";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEDIA } from "@/config/media";
import { isOrderInProgress, useOrdersStore } from "@/stores/orders-store";
import { cn } from "@/lib/utils";

const AVATAR_PRESETS = [
  { label: "Avatar 1", src: MEDIA.avatars.customer1.src },
  { label: "Avatar 2", src: MEDIA.avatars.customer2.src },
  { label: "Avatar 3", src: MEDIA.avatars.customer3.src },
  { label: "Avatar 4", src: MEDIA.avatars.customer4.src },
  { label: "Avatar 5", src: MEDIA.drivers.driver3.src },
  { label: "Avatar 6", src: MEDIA.drivers.driver4.src },
] as const;

export interface CustomerProfileInitialData {
  userId: string;
  email: string | null;
  fullName: string;
  username: string;
  avatarUrl: string;
  phone: string;
  notifyOrderUpdates: boolean;
  notifyPromos: boolean;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.readAsDataURL(file);
  });
}

export function CustomerProfileHub({
  initialProfile,
  initialAddresses,
  isDemoMode,
}: {
  initialProfile: CustomerProfileInitialData;
  initialAddresses?: SavedAddressDTO[];
  isDemoMode: boolean;
}) {
  const router = useRouter();
  const { orders } = useOrdersStore();

  const [hydrated, setHydrated] = React.useState(false);

  // Profile Identity State (Username & Foto Profil CANNOT be empty)
  const [username, setUsername] = React.useState(initialProfile.username);
  const [fullName, setFullName] = React.useState(initialProfile.fullName);
  const [avatarUrl, setAvatarUrl] = React.useState(initialProfile.avatarUrl);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = React.useState(
    initialProfile.avatarUrl
  );
  const [identityError, setIdentityError] = React.useState<string | null>(null);
  const [savingIdentity, setSavingIdentity] = React.useState(false);

  // Settings State
  const [phone, setPhone] = React.useState(initialProfile.phone || "081234560001");
  const [notifyOrders, setNotifyOrders] = React.useState(
    initialProfile.notifyOrderUpdates
  );
  const [notifyPromos, setNotifyPromos] = React.useState(
    initialProfile.notifyPromos
  );
  const [savingSettings, setSavingSettings] = React.useState(false);
  const [loggingOut, startLogout] = React.useTransition();

  React.useEffect(() => {
    setHydrated(true);
    // Load local custom DataURL avatar if stored in demo mode
    if (isDemoMode) {
      try {
        const localCustomAvatar = localStorage.getItem(
          `padamara_custom_avatar_${initialProfile.userId}`
        );
        if (localCustomAvatar && localCustomAvatar.trim().length > 0) {
          setAvatarPreview(localCustomAvatar);
        }
      } catch {
        // Ignore storage error
      }
    }
  }, [isDemoMode, initialProfile.userId]);

  const activeOrders = React.useMemo(
    () => (hydrated ? orders.filter((o) => isOrderInProgress(o.status)) : []),
    [hydrated, orders]
  );

  const historyOrders = React.useMemo(
    () => (hydrated ? orders.filter((o) => !isOrderInProgress(o.status)) : []),
    [hydrated, orders]
  );

  const trimmedUsername = username.trim();
  const isUsernameEmpty = trimmedUsername.length === 0;
  const isUsernameInvalid =
    !isUsernameEmpty &&
    (trimmedUsername.length < 3 || !/^[a-zA-Z0-9_.]+$/.test(trimmedUsername));
  const isAvatarEmpty = !avatarFile && avatarPreview.trim().length === 0;

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setIdentityError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setIdentityError("Format foto profil harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setIdentityError("Ukuran foto profil maksimal 5 MB.");
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAvatarFile(file);
      setAvatarPreview(dataUrl);
    } catch {
      setIdentityError("Gagal membaca file foto profil.");
    }
  };

  const handlePickPresetAvatar = (src: string) => {
    setIdentityError(null);
    setAvatarFile(null);
    setAvatarUrl(src);
    setAvatarPreview(src);
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIdentityError(null);

    if (isUsernameEmpty) {
      const msg = "Username tidak boleh kosong.";
      setIdentityError(msg);
      toast.error(msg);
      return;
    }

    if (isUsernameInvalid) {
      const msg =
        "Username minimal 3 karakter dan hanya boleh huruf, angka, titik (.), atau garis bawah (_).";
      setIdentityError(msg);
      toast.error(msg);
      return;
    }

    if (fullName.trim().length < 2) {
      const msg = "Nama lengkap minimal 2 karakter.";
      setIdentityError(msg);
      toast.error(msg);
      return;
    }

    if (isAvatarEmpty) {
      const msg = "Foto profil tidak boleh kosong.";
      setIdentityError(msg);
      toast.error(msg);
      return;
    }

    setSavingIdentity(true);
    try {
      const formData = new FormData();
      formData.set("username", trimmedUsername);
      formData.set("fullName", fullName.trim());
      formData.set("avatarUrl", avatarUrl);
      if (avatarFile) formData.set("avatarFile", avatarFile);

      const res = await updateCustomerIdentityAction(formData);
      if (!res.success) {
        setIdentityError(res.error ?? "Gagal memperbarui profil.");
        toast.error(res.error ?? "Gagal memperbarui profil.");
        return;
      }

      if (isDemoMode) {
        try {
          if (avatarFile && avatarPreview.startsWith("data:")) {
            localStorage.setItem(
              `padamara_custom_avatar_${initialProfile.userId}`,
              avatarPreview
            );
          } else {
            localStorage.removeItem(
              `padamara_custom_avatar_${initialProfile.userId}`
            );
          }
        } catch {
          // Ignore quota error
        }
      }

      if (res.avatarUrl && res.avatarUrl.startsWith("http")) {
        setAvatarUrl(res.avatarUrl);
      }

      toast.success(res.message ?? "Profil berhasil diperbarui!");
      router.refresh();
    } finally {
      setSavingIdentity(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await updateCustomerSettingsAction({
        phone,
        notifyOrderUpdates: notifyOrders,
        notifyPromos,
      });
      if (!res.success) {
        toast.error(res.error ?? "Gagal menyimpan pengaturan.");
        return;
      }
      toast.success(res.message ?? "Pengaturan disimpan!");
      router.refresh();
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction("/login");
    });
  };

  return (
    <div className="container py-6 max-w-4xl space-y-6 animate-fade-up">
      {/* Top Profile Identity Banner */}
      <Card className="overflow-hidden border-border/90 shadow-brand-md">
        <div className="bg-forest-900 px-5 py-6 sm:px-7 text-cream-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-full border-2 border-cream-300 bg-forest-700 shadow-brand-md">
              {avatarPreview.startsWith("data:") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt={username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <SafeImage
                  src={avatarPreview}
                  alt={username}
                  fill
                  sizes="80px"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-heading text-lg sm:text-xl font-extrabold text-cream-100 truncate">
                  {fullName || "Pelanggan PADAMARA"}
                </h1>
                <Badge className="bg-olive-600 text-cream-100 border-0">
                  @{trimmedUsername || initialProfile.username}
                </Badge>
              </div>
              {initialProfile.email && (
                <p className="text-xs text-cream-100/75 mt-0.5 truncate">
                  {initialProfile.email}
                </p>
              )}
              <p className="text-xs text-cream-300 mt-1 font-medium">
                {activeOrders.length} pesanan aktif · {historyOrders.length}{" "}
                riwayat selesai
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="driver-primary"
            size="sm"
            disabled={loggingOut}
            onClick={handleLogout}
            className="self-start sm:self-center shrink-0"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Keluar..." : "Log Out"}
          </Button>
        </div>
      </Card>

      {/* 5-Section Customer Profile Hub Tabs */}
      <Tabs defaultValue="identity" className="space-y-5">
        <TabsList className="w-full justify-start overflow-x-auto no-scrollbar h-auto flex-nowrap p-1.5 gap-1">
          <TabsTrigger value="identity" className="gap-1.5 shrink-0">
            <User className="h-4 w-4" />
            Edit Profil
          </TabsTrigger>
          <TabsTrigger value="addresses" className="gap-1.5 shrink-0">
            <MapPin className="h-4 w-4" />
            Alamat
          </TabsTrigger>
          <TabsTrigger value="active-orders" className="gap-1.5 shrink-0">
            <Clock className="h-4 w-4" />
            Pesanan ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="order-history" className="gap-1.5 shrink-0">
            <PackageCheck className="h-4 w-4" />
            Riwayat ({historyOrders.length})
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5 shrink-0">
            <Settings className="h-4 w-4" />
            Pengaturan
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: EDIT PROFILE PHOTO & USERNAME (NON-EMPTY ENFORCED) */}
        <TabsContent value="identity">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Camera className="h-4 w-4 text-olive-600" />
                Edit Foto Profil & Username
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Foto profil dan username wajib terisi (tidak boleh dikosongkan).
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveIdentity} className="space-y-5" noValidate>
                {identityError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-brand-danger/30 bg-brand-danger/10 p-3 text-xs text-brand-danger"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{identityError}</span>
                  </div>
                )}

                {/* Avatar Uploader + Presets */}
                <div className="space-y-3">
                  <Label>
                    Foto Profil <span className="text-brand-danger">*</span>
                  </Label>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-olive-600 bg-cream-200 shadow-brand-sm">
                      {avatarPreview.startsWith("data:") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarPreview}
                          alt="Pratinjau foto profil"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <SafeImage
                          src={avatarPreview}
                          alt="Pratinjau foto profil"
                          fill
                          sizes="96px"
                        />
                      )}
                    </div>

                    <div className="space-y-2 flex-1 w-full">
                      <label
                        htmlFor="profile-avatar-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-olive-600/45 bg-cream-100 px-4 py-2.5 text-xs font-semibold text-forest-900 hover:bg-cream-200 transition-colors"
                      >
                        <Upload className="h-4 w-4 text-olive-600" />
                        {avatarFile
                          ? `Ganti Foto (${avatarFile.name})`
                          : "Unggah Foto dari Perangkat"}
                        <input
                          id="profile-avatar-upload"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleAvatarFileChange}
                          className="sr-only"
                        />
                      </label>
                      <p className="text-[11px] text-muted-foreground">
                        JPG, PNG, atau WebP (maks. 5 MB), atau pilih salah satu
                        avatar di bawah:
                      </p>
                    </div>
                  </div>

                  {/* Preset Avatars */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {AVATAR_PRESETS.map((preset) => {
                      const selected = !avatarFile && avatarUrl === preset.src;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handlePickPresetAvatar(preset.src)}
                          aria-label={`Pilih ${preset.label}`}
                          className={cn(
                            "relative h-12 w-12 overflow-hidden rounded-full border-2 transition-transform hover:scale-105",
                            selected
                              ? "border-olive-600 ring-2 ring-olive-600/30"
                              : "border-border opacity-80 hover:opacity-100"
                          )}
                        >
                          <SafeImage
                            src={preset.src}
                            alt={preset.label}
                            fill
                            sizes="48px"
                          />
                          {selected && (
                            <span className="absolute inset-0 bg-forest-900/35 flex items-center justify-center text-cream-100">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-username">
                      Username <span className="text-brand-danger">*</span>
                    </Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                        @
                      </span>
                      <Input
                        id="prof-username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setIdentityError(null);
                        }}
                        placeholder="username_anda"
                        className={cn(
                          "pl-8",
                          (isUsernameEmpty || isUsernameInvalid) &&
                            "border-brand-danger focus-visible:ring-brand-danger"
                        )}
                        required
                      />
                    </div>
                    {isUsernameEmpty ? (
                      <p className="text-xs font-medium text-brand-danger">
                        Username wajib diisi dan tidak boleh kosong.
                      </p>
                    ) : isUsernameInvalid ? (
                      <p className="text-xs text-brand-danger">
                        Minimal 3 karakter (huruf, angka, titik, atau underscore).
                      </p>
                    ) : (
                      <p className="text-[11px] text-muted-foreground">
                        Tampil sebagai @{trimmedUsername} di aplikasi.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="prof-fullname">
                      Nama Lengkap <span className="text-brand-danger">*</span>
                    </Label>
                    <Input
                      id="prof-fullname"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama Lengkap Anda"
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={
                      savingIdentity ||
                      isUsernameEmpty ||
                      isUsernameInvalid ||
                      isAvatarEmpty ||
                      fullName.trim().length < 2
                    }
                  >
                    {savingIdentity ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Simpan Foto & Username
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: ADDRESSES */}
        <TabsContent value="addresses">
          <AddressManager
            initialAddresses={initialAddresses}
            isDemoMode={isDemoMode}
          />
        </TabsContent>

        {/* TAB 3: ACTIVE ORDERS */}
        <TabsContent value="active-orders" className="space-y-3.5">
          {activeOrders.length === 0 ? (
            <EmptyState
              variant="orders"
              title="Belum ada pesanan yang sedang diproses"
              description="Pesanan aktif beserta kode pesanan akan tampil di sini."
              action={
                <Button asChild>
                  <Link href="/">Belanja Sekarang</Link>
                </Button>
              }
            />
          ) : (
            activeOrders.map((order) => (
              <OrderCardItem key={order.id} order={order} />
            ))
          )}
        </TabsContent>

        {/* TAB 4: ORDER HISTORY */}
        <TabsContent value="order-history" className="space-y-3.5">
          {historyOrders.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Belum ada riwayat pesanan"
              description="Semua transaksi selesai dan dibatalkan akan tercatat di sini."
            />
          ) : (
            historyOrders.map((order) => (
              <OrderCardItem key={order.id} order={order} />
            ))
          )}
        </TabsContent>

        {/* TAB 5: SETTINGS & LOGOUT */}
        <TabsContent value="settings" className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Pengaturan Kontak & Notifikasi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="space-y-1.5 max-w-md">
                  <Label htmlFor="set-phone">Nomor WhatsApp Aktif</Label>
                  <Input
                    id="set-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Digunakan driver mahasiswa untuk menghubungi Anda saat
                    pengantaran.
                  </p>
                </div>

                <Separator />

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-forest-900">
                      Notifikasi Status Pesanan
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Kabari saat pesanan diterima toko, diambil driver, hingga
                      tiba.
                    </p>
                  </div>
                  <Switch
                    checked={notifyOrders}
                    onCheckedChange={setNotifyOrders}
                    aria-label="Aktifkan notifikasi pesanan"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-forest-900">
                      Info Promo & Diskon Toko Kelontong
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Dapatkan kabar paket sembako hemat di sekitar kampus.
                    </p>
                  </div>
                  <Switch
                    checked={notifyPromos}
                    onCheckedChange={setNotifyPromos}
                    aria-label="Aktifkan notifikasi promo"
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" disabled={savingSettings}>
                    {savingSettings ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      "Simpan Pengaturan"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-brand-danger/25">
            <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-heading text-sm font-bold text-forest-900">
                  Keluar dari Akun Pelanggan
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Anda perlu masuk kembali sebelum menambahkan keranjang,
                  mengatur alamat, atau checkout.
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? "Keluar..." : "Log Out Sekarang"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

