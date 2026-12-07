"use client";

import * as React from "react";
import {
  Bike,
  Camera,
  Check,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Save,
  ShieldCheck,
  Star,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { logoutAction } from "@/app/actions/auth";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MEDIA } from "@/config/media";
import { useDriverStore } from "@/stores/driver-store";
import { cn } from "@/lib/utils";

const DRIVER_AVATARS = [
  { label: "Driver 1", src: MEDIA.drivers.driver1.src },
  { label: "Driver 2", src: MEDIA.drivers.driver2.src },
  { label: "Driver 3", src: MEDIA.drivers.driver3.src },
  { label: "Driver 4", src: MEDIA.drivers.driver4.src },
] as const;

export interface DriverIdentityProps {
  fullName: string;
  email: string | null;
  avatarUrl: string;
  studentId: string;
  university: string;
  phone: string;
}

export function DriverProfileView({
  identity,
}: {
  identity: DriverIdentityProps;
}) {
  const { vehicleProfile, completedOrders, updateVehicleProfile } =
    useDriverStore();
  const [hydrated, setHydrated] = React.useState(false);
  const [avatarUrl, setAvatarUrl] = React.useState(identity.avatarUrl);
  const [displayName, setDisplayName] = React.useState(identity.fullName);
  const [phone, setPhone] = React.useState(identity.phone || "081234560011");
  const [vehicleName, setVehicleName] = React.useState("Honda Beat Hitam");
  const [plateNumber, setPlateNumber] = React.useState("B 4521 KMP");
  const [loggingOut, startLogout] = React.useTransition();

  React.useEffect(() => {
    setHydrated(true);
    setPhone(vehicleProfile.phone || identity.phone || "081234560011");
    setVehicleName(vehicleProfile.vehicleName);
    setPlateNumber(vehicleProfile.plateNumber);
  }, [vehicleProfile, identity.phone]);

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim().length < 9) {
      toast.error("Nomor WhatsApp minimal 9 digit.");
      return;
    }
    if (vehicleName.trim().length < 3) {
      toast.error("Nama kendaraan minimal 3 karakter.");
      return;
    }
    updateVehicleProfile({
      phone: phone.trim(),
      vehicleName: vehicleName.trim(),
      plateNumber: plateNumber.trim() || "-",
    });
    toast.success("Data kontak & kendaraan pengantar berhasil disimpan!");
  };

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !avatarUrl.trim()) {
      toast.error("Nama lengkap dan foto profil tidak boleh kosong.");
      return;
    }
    toast.success("Profil driver berhasil diperbarui!");
  };

  return (
    <div className="container py-6 sm:py-8 max-w-4xl space-y-6 animate-fade-up">
      {/* Top White Profile Banner Card */}
      <Card className="overflow-hidden bg-white shadow-brand-md">
        <div className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-olive-600 bg-cream-200 shadow-brand-sm">
              <SafeImage
                src={avatarUrl}
                alt={displayName}
                fill
                sizes="80px"
              />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-xl font-extrabold text-forest-900 truncate">
                  {displayName}
                </h1>
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  KTM Terverifikasi
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-olive-600" />
                {identity.university} · NIM {identity.studentId}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs font-medium text-forest-900">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-olive-600 text-olive-600" />
                  Rating 4.95
                </span>
                <span>·</span>
                <span>
                  {hydrated ? completedOrders.length : 0} Pengantaran Selesai
                </span>
                <span>·</span>
                <span>{vehicleName}</span>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={loggingOut}
            onClick={() =>
              startLogout(async () => {
                await logoutAction("/driver/login");
              })
            }
            className="self-start sm:self-center shrink-0"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Keluar..." : "Log Out"}
          </Button>
        </div>
      </Card>

      {/* Organized Driver Profile Tabs */}
      <Tabs defaultValue="vehicle" className="space-y-5">
        <TabsList className="w-full sm:w-auto justify-start overflow-x-auto no-scrollbar">
          <TabsTrigger value="vehicle" className="gap-1.5">
            <Bike className="h-4 w-4" />
            Kendaraan & Kontak
          </TabsTrigger>
          <TabsTrigger value="identity" className="gap-1.5">
            <User className="h-4 w-4" />
            Foto & Identitas
          </TabsTrigger>
          <TabsTrigger value="ktm" className="gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            Verifikasi KTM
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: VEHICLE & CONTACT */}
        <TabsContent value="vehicle">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">
                Pengaturan Kendaraan & WhatsApp Pengantar
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Informasi kendaraan ditampilkan kepada pelanggan saat Anda
                mengantar pesanan.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveVehicle} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="drv-vehicle">
                      Jenis & Warna Kendaraan
                    </Label>
                    <Input
                      id="drv-vehicle"
                      value={vehicleName}
                      onChange={(e) => setVehicleName(e.target.value)}
                      placeholder="Contoh: Honda Beat Hitam / Sepeda Kampus"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="drv-plate">Nomor Plat Kendaraan</Label>
                    <Input
                      id="drv-plate"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      placeholder="Contoh: B 4521 KMP"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 max-w-md">
                  <Label htmlFor="drv-phone">Nomor WhatsApp Aktif</Label>
                  <Input
                    id="drv-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit">
                    <Save className="h-4 w-4" />
                    Simpan Kendaraan & Kontak
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: PHOTO & IDENTITY */}
        <TabsContent value="identity">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Camera className="h-4 w-4 text-olive-600" />
                Foto Profil & Nama Driver
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveIdentity} className="space-y-4">
                <div className="space-y-2">
                  <Label>Pilih Avatar Driver</Label>
                  <div className="flex flex-wrap gap-3">
                    {DRIVER_AVATARS.map((av) => {
                      const active = avatarUrl === av.src;
                      return (
                        <button
                          key={av.label}
                          type="button"
                          onClick={() => setAvatarUrl(av.src)}
                          className={cn(
                            "relative h-14 w-14 overflow-hidden rounded-full border-2 transition-transform hover:scale-105",
                            active
                              ? "border-olive-600 ring-2 ring-olive-600/30"
                              : "border-border opacity-80 hover:opacity-100"
                          )}
                        >
                          <SafeImage
                            src={av.src}
                            alt={av.label}
                            fill
                            sizes="56px"
                          />
                          {active && (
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
                    <Label htmlFor="drv-name">Nama Lengkap Driver</Label>
                    <Input
                      id="drv-name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email Terdaftar</Label>
                    <Input value={identity.email ?? "-"} disabled />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit">
                    <Save className="h-4 w-4" />
                    Simpan Profil Driver
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: KTM VERIFICATION INFO */}
        <TabsContent value="ktm">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-base">
                Status Verifikasi Kemahasiswaan (KTM)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border border-brand-success/30 bg-brand-success/10 p-4 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-brand-success shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-bold text-forest-900 text-sm">
                    Kartu Tanda Mahasiswa Terverifikasi Resmi
                  </p>
                  <p className="text-forest-900/80">
                    NIM <strong>{identity.studentId}</strong> dari{" "}
                    <strong>{identity.university}</strong> telah diverifikasi
                    oleh tim Admin PADAMARA. Dokumen KTM Anda tersimpan terenkripsi
                    di bucket privat.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
