"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  Crosshair,
  ExternalLink,
  Lock,
  MapPin,
  Plus,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  setDefaultAddressAction,
  type SavedAddressDTO,
} from "@/app/actions/addresses";
import { AddressPickerDialog } from "@/components/customer/address-picker-dialog";
import { useCustomerAuth } from "@/components/customer/customer-auth-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getPrimaryAddress, useAddressStore } from "@/stores/address-store";
import { cn } from "@/lib/utils";

export function LocationHeaderPicker({
  initialAddresses,
  isDemoMode,
}: {
  initialAddresses?: SavedAddressDTO[];
  isDemoMode: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useCustomerAuth();
  const { addresses, hydrateFromServer, setDefaultAddressLocal } =
    useAddressStore();

  const [listOpen, setListOpen] = React.useState(false);
  const [mapDialogOpen, setMapDialogOpen] = React.useState(false);
  const [autoDetectGps, setAutoDetectGps] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setHydrated(true);
    if (!isDemoMode && initialAddresses) {
      hydrateFromServer(initialAddresses);
    }
  }, [isDemoMode, initialAddresses, hydrateFromServer]);

  const primaryAddress =
    hydrated && isAuthenticated ? getPrimaryAddress(addresses) : null;

  const handleOpenPicker = () => {
    if (!isAuthenticated) {
      toast.info(
        "Silakan masuk sebagai Pelanggan terlebih dahulu untuk menambahkan dan mengatur alamat."
      );
      router.push(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    setListOpen(true);
  };

  const handleSelectPrimary = async (addr: SavedAddressDTO) => {
    if (addr.is_default) {
      setListOpen(false);
      return;
    }
    setDefaultAddressLocal(addr.id);
    if (!isDemoMode) {
      const res = await setDefaultAddressAction(addr.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal mengganti Alamat Utama.");
        return;
      }
    }
    toast.success(`Alamat Utama diganti ke "${addr.label}".`);
    setListOpen(false);
  };

  const openMapAdd = (detectGps: boolean) => {
    setListOpen(false);
    setAutoDetectGps(detectGps);
    setMapDialogOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpenPicker}
        aria-label="Pilih atau deteksi alamat pengantaran"
        className="inline-flex items-center gap-1.5 rounded-full bg-cream-200/95 px-3 py-1.5 text-left text-xs font-medium text-forest-900 transition-all duration-200 hover:bg-cream-300 active:scale-[0.98] min-w-0 max-w-[185px] sm:max-w-[250px]"
      >
        {isAuthenticated ? (
          <MapPin className="h-3.5 w-3.5 shrink-0 text-olive-600" />
        ) : (
          <Lock className="h-3 w-3 shrink-0 text-olive-600" />
        )}
        <span className="truncate font-semibold">
          {isAuthenticated
            ? primaryAddress?.label ?? "Pilih Alamat"
            : "Masuk untuk Alamat"}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-forest-900/60" />
      </button>

      {isAuthenticated && (
        <>
          <Dialog open={listOpen} onOpenChange={setListOpen}>
            <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Pilih Alamat Pengantaran</DialogTitle>
                <DialogDescription>
                  Deteksi posisi Anda via GPS atau pilih dari alamat tersimpan.
                  Hanya 1 alamat yang aktif sebagai Alamat Utama.
                </DialogDescription>
              </DialogHeader>

              <Button
                type="button"
                variant="accent"
                className="w-full"
                onClick={() => openMapAdd(true)}
              >
                <Crosshair className="h-4 w-4" />
                Deteksi Lokasi Saya Sekarang (GPS Otomatis)
              </Button>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Alamat Tersimpan ({addresses.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => openMapAdd(false)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-olive-600 hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Baru
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <p className="rounded-xl border border-border bg-cream-100 p-4 text-center text-xs text-muted-foreground">
                    Belum ada alamat tersimpan. Klik tombol deteksi GPS di atas
                    untuk menambahkan lokasi Anda secara otomatis.
                  </p>
                ) : (
                  addresses.map((addr) => (
                    <div
                      key={addr.id}
                      onClick={() => handleSelectPrimary(addr)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          void handleSelectPrimary(addr);
                        }
                      }}
                      className={cn(
                        "w-full rounded-2xl border p-3.5 text-left transition-all cursor-pointer",
                        addr.is_default
                          ? "border-olive-600/50 bg-cream-300/50 shadow-brand-xs"
                          : "border-border bg-white hover:bg-cream-100"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading text-sm font-bold text-forest-900">
                            {addr.label}
                          </span>
                          {addr.is_default && (
                            <Badge variant="accent" className="text-[10px]">
                              <Star className="h-2.5 w-2.5 fill-cream-100" />
                              Alamat Utama
                            </Badge>
                          )}
                        </div>
                        {addr.is_default ? (
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive-600 text-cream-100">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-olive-600 shrink-0">
                            Jadikan Utama
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-forest-900/80 line-clamp-2">
                        {addr.address}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate">
                          {addr.notes
                            ? `Patokan: ${addr.notes}`
                            : "Pin peta tersimpan"}
                        </span>
                        <a
                          href={`https://www.google.com/maps?q=${addr.lat},${addr.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 shrink-0 font-semibold text-olive-600 hover:underline"
                        >
                          Maps
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>

          <AddressPickerDialog
            open={mapDialogOpen}
            onOpenChange={setMapDialogOpen}
            autoDetectOnOpen={autoDetectGps}
            isDemoMode={isDemoMode}
          />
        </>
      )}
    </>
  );
}
