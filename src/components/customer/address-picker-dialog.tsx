"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  addAddressAction,
  updateAddressAction,
  type SavedAddressDTO,
} from "@/app/actions/addresses";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SITE_CONFIG } from "@/config/site";
import { addressSchema } from "@/lib/validators/address";
import { useAddressStore } from "@/stores/address-store";

const LeafletLocationMap = dynamic(
  () => import("@/components/shared/leaflet-location-map"),
  {
    ssr: false,
    loading: () => (
      <div className="h-64 w-full animate-pulse rounded-2xl bg-cream-200 flex items-center justify-center text-xs text-muted-foreground">
        Memuat peta interaktif...
      </div>
    ),
  }
);

const LABEL_PRESETS = ["Kos", "Kampus", "Rumah", "Asrama", "Kantor"] as const;

interface SearchResultItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface AddressPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress?: SavedAddressDTO | null;
  autoDetectOnOpen?: boolean;
  isDemoMode: boolean;
  onSaved?: (saved: SavedAddressDTO) => void;
}

export function AddressPickerDialog({
  open,
  onOpenChange,
  editingAddress = null,
  autoDetectOnOpen = false,
  isDemoMode,
  onSaved,
}: AddressPickerDialogProps) {
  const { addAddressLocal, updateAddressLocal, setLiveLocation, addresses } =
    useAddressStore();

  const [lat, setLat] = React.useState<number>(SITE_CONFIG.defaultMapCenter.lat);
  const [lng, setLng] = React.useState<number>(SITE_CONFIG.defaultMapCenter.lng);
  const [detectedAddress, setDetectedAddress] = React.useState<string>("");
  const [label, setLabel] = React.useState<string>("Kos");
  const [notes, setNotes] = React.useState<string>("");
  const [isDefault, setIsDefault] = React.useState<boolean>(true);

  const [detectingGps, setDetectingGps] = React.useState(false);
  const [resolvingAddress, setResolvingAddress] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<SearchResultItem[]>(
    []
  );
  const [searching, setSearching] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const reverseGeocode = React.useCallback(
    async (targetLat: number, targetLng: number, updateLive = false) => {
      setResolvingAddress(true);
      try {
        const res = await fetch(
          `/api/geocode/reverse?lat=${encodeURIComponent(targetLat)}&lng=${encodeURIComponent(targetLng)}`
        );
        const data = (await res.json()) as {
          formattedAddress?: string;
          shortArea?: string;
        };
        const formatted =
          data.formattedAddress ||
          `Lokasi GPS (${targetLat.toFixed(5)}, ${targetLng.toFixed(5)})`;
        setDetectedAddress(formatted);
        if (updateLive) {
          setLiveLocation({
            lat: targetLat,
            lng: targetLng,
            address: formatted,
            shortArea: data.shortArea ?? formatted.slice(0, 36),
            detectedAt: new Date().toISOString(),
          });
        }
      } catch {
        setDetectedAddress(
          `Lokasi GPS (${targetLat.toFixed(5)}, ${targetLng.toFixed(5)})`
        );
      } finally {
        setResolvingAddress(false);
      }
    },
    [setLiveLocation]
  );

  const detectCurrentGps = React.useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      toast.error(
        "Perangkat atau browser Anda tidak mendukung deteksi lokasi GPS."
      );
      return;
    }

    setDetectingGps(true);
    setErrorMsg(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const nextLat = position.coords.latitude;
        const nextLng = position.coords.longitude;
        setLat(nextLat);
        setLng(nextLng);
        await reverseGeocode(nextLat, nextLng, true);
        setDetectingGps(false);
        toast.success("Lokasi Anda berhasil dideteksi dari GPS!");
      },
      (geoErr) => {
        setDetectingGps(false);
        const msg =
          geoErr.code === geoErr.PERMISSION_DENIED
            ? "Izin akses lokasi ditolak. Aktifkan izin lokasi di browser atau geser pin pada peta."
            : "Tidak dapat mendeteksi sinyal GPS saat ini. Anda bisa geser pin atau cari nama jalan di peta.";
        setErrorMsg(msg);
        toast.error(msg);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [reverseGeocode]);

  // Reset form when dialog opens
  React.useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    setSearchQuery("");
    setSearchResults([]);

    if (editingAddress) {
      setLat(editingAddress.lat);
      setLng(editingAddress.lng);
      setDetectedAddress(editingAddress.address);
      setLabel(editingAddress.label);
      setNotes(editingAddress.notes ?? "");
      setIsDefault(editingAddress.is_default);
    } else {
      setLat(SITE_CONFIG.defaultMapCenter.lat);
      setLng(SITE_CONFIG.defaultMapCenter.lng);
      setLabel("Kos");
      setNotes("");
      setIsDefault(addresses.length === 0 || true);
      if (autoDetectOnOpen) {
        detectCurrentGps();
      } else {
        void reverseGeocode(
          SITE_CONFIG.defaultMapCenter.lat,
          SITE_CONFIG.defaultMapCenter.lng
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingAddress]);

  const handleMapPinChange = React.useCallback(
    (nextLat: number, nextLng: number) => {
      setLat(nextLat);
      setLng(nextLng);
      void reverseGeocode(nextLat, nextLng);
    },
    [reverseGeocode]
  );

  const handleSearchPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q.length < 3) {
      toast.info("Ketik minimal 3 huruf untuk mencari lokasi.");
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/geocode/search?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { results?: SearchResultItem[] };
      setSearchResults(data.results ?? []);
      if ((data.results ?? []).length === 0) {
        toast.info("Lokasi tidak ditemukan. Coba nama jalan atau kecamatan.");
      }
    } catch {
      toast.error("Gagal mencari lokasi.");
    } finally {
      setSearching(false);
    }
  };

  const handlePickSearchResult = (item: SearchResultItem) => {
    setLat(item.lat);
    setLng(item.lng);
    setDetectedAddress(item.address);
    setSearchResults([]);
    setSearchQuery("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = addressSchema.safeParse({
      label,
      address: detectedAddress,
      lat,
      lng,
      notes: notes.trim() || null,
      isDefault,
    });

    if (!parsed.success) {
      setErrorMsg(
        parsed.error.errors[0]?.message ?? "Periksa kembali data alamat."
      );
      return;
    }

    setSaving(true);
    try {
      if (isDemoMode) {
        if (editingAddress) {
          updateAddressLocal(editingAddress.id, {
            label: parsed.data.label,
            address: parsed.data.address,
            lat: parsed.data.lat,
            lng: parsed.data.lng,
            notes: parsed.data.notes ?? null,
            is_default: parsed.data.isDefault,
          });
          toast.success(
            parsed.data.isDefault
              ? "Alamat diperbarui & ditetapkan sebagai Alamat Utama."
              : "Alamat berhasil diperbarui."
          );
        } else {
          const created = addAddressLocal({
            label: parsed.data.label,
            address: parsed.data.address,
            lat: parsed.data.lat,
            lng: parsed.data.lng,
            notes: parsed.data.notes ?? null,
            is_default: parsed.data.isDefault,
          });
          toast.success(
            created.is_default
              ? "Alamat baru disimpan sebagai Alamat Utama!"
              : "Alamat baru berhasil disimpan!"
          );
          onSaved?.(created);
        }
        onOpenChange(false);
        return;
      }

      // Live Supabase Server Action
      const res = editingAddress
        ? await updateAddressAction(editingAddress.id, parsed.data)
        : await addAddressAction(parsed.data);

      if (!res.success) {
        setErrorMsg(res.error ?? "Gagal menyimpan alamat.");
        toast.error(res.error ?? "Gagal menyimpan alamat.");
        return;
      }

      if (res.data) {
        if (editingAddress) {
          updateAddressLocal(editingAddress.id, {
            label: res.data.label,
            address: res.data.address,
            lat: res.data.lat,
            lng: res.data.lng,
            notes: res.data.notes,
            is_default: res.data.is_default,
          });
        } else {
          addAddressLocal({
            id: res.data.id,
            label: res.data.label,
            address: res.data.address,
            lat: res.data.lat,
            lng: res.data.lng,
            notes: res.data.notes,
            is_default: res.data.is_default,
          });
        }
        onSaved?.(res.data);
      }

      toast.success(res.message ?? "Alamat disimpan!");
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingAddress
              ? "Edit Alamat Pengantaran"
              : "Deteksi Lokasi & Tambah Alamat"}
          </DialogTitle>
          <DialogDescription>
            Deteksi otomatis posisi Anda saat ini atau geser pin di peta. Alamat
            akan terisi otomatis tanpa perlu mengetik manual.
          </DialogDescription>
        </DialogHeader>

        {/* Primary Auto-GPS Button */}
        <Button
          type="button"
          variant="accent"
          className="w-full"
          onClick={detectCurrentGps}
          disabled={detectingGps}
        >
          {detectingGps ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mendeteksi Lokasi GPS Anda...
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4" />
              Deteksi Lokasi Saya Sekarang (GPS Otomatis)
            </>
          )}
        </Button>

        {/* Place Search Bar */}
        <form onSubmit={handleSearchPlace} className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari gedung kampus, nama jalan, atau area kos..."
              className="pl-9 h-10 text-xs sm:text-sm"
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="h-10 px-4"
            disabled={searching}
          >
            {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cari"}
          </Button>
        </form>

        {searchResults.length > 0 && (
          <div className="rounded-xl border border-border bg-white divide-y divide-border/70 max-h-40 overflow-y-auto shadow-brand-sm">
            {searchResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePickSearchResult(item)}
                className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-xs hover:bg-cream-200/70 transition-colors"
              >
                <MapPin className="h-4 w-4 text-olive-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-semibold text-forest-900 truncate">
                    {item.name}
                  </p>
                  <p className="text-muted-foreground line-clamp-1">
                    {item.address}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Interactive Leaflet Map */}
        <LeafletLocationMap
          lat={lat}
          lng={lng}
          onSelectPosition={handleMapPinChange}
          onRequestGps={detectCurrentGps}
          detectingGps={detectingGps}
          heightClassName="h-56 sm:h-64"
        />

        {/* Auto-detected Address Preview (read-only by default, editable if needed) */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="rounded-2xl border border-olive-600/25 bg-cream-100/80 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-olive-600">
                <MapPin className="h-3.5 w-3.5" />
                {resolvingAddress
                  ? "Membaca nama jalan dari peta..."
                  : "Alamat Terdeteksi Otomatis"}
              </span>
              <a
                href={`https://www.google.com/maps?q=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-900 hover:text-olive-600 underline-offset-2 hover:underline"
              >
                Lihat di Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-sm font-medium text-forest-900 leading-snug">
              {resolvingAddress
                ? "Sedang mengambil detail alamat..."
                : detectedAddress ||
                  `Koordinat (${lat.toFixed(5)}, ${lng.toFixed(5)})`}
            </p>
            <p className="text-[11px] text-muted-foreground font-mono">
              Pin: {lat.toFixed(5)}, {lng.toFixed(5)} · Geser pin di peta untuk
              presisi lebih akurat
            </p>
          </div>

          {/* Label Presets + Custom Label */}
          <div className="space-y-2">
            <Label htmlFor="addr-label">Simpan Alamat Sebagai</Label>
            <div className="flex flex-wrap gap-1.5">
              {LABEL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLabel(preset)}
                  className={
                    label === preset
                      ? "rounded-full bg-forest-900 px-3 py-1 text-xs font-semibold text-cream-100"
                      : "rounded-full bg-cream-200 px-3 py-1 text-xs font-medium text-forest-900 hover:bg-cream-300"
                  }
                >
                  {preset}
                </button>
              ))}
            </div>
            <Input
              id="addr-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Kos Melati, Gedung FT, Rumah..."
              required
            />
          </div>

          {/* Driver Landmark Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="addr-notes">
              Patokan / Catatan untuk Driver (Opsional)
            </Label>
            <Input
              id="addr-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Gerbang hijau sebelah fotokopi, lantai 2..."
            />
          </div>

          {/* Strictly 1 Primary Address Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-white p-3.5">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-forest-900 flex items-center gap-1.5">
                <Star className="h-4 w-4 text-olive-600 fill-olive-600" />
                Jadikan Alamat Utama
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Hanya <strong>1 alamat</strong> yang bisa menjadi Alamat Utama.
                Jika diaktifkan, alamat utama sebelumnya otomatis terganti.
              </p>
            </div>
            <Switch
              checked={isDefault}
              onCheckedChange={setIsDefault}
              disabled={!editingAddress && addresses.length === 0}
              aria-label="Jadikan Alamat Utama"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-brand-danger">
              {errorMsg}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving || resolvingAddress || detectingGps}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : editingAddress ? (
                "Simpan Perubahan"
              ) : (
                "Simpan Alamat"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

