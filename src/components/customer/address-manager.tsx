"use client";

import * as React from "react";
import {
  CheckCircle2,
  Crosshair,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteAddressAction,
  setDefaultAddressAction,
  type SavedAddressDTO,
} from "@/app/actions/addresses";
import { AddressPickerDialog } from "@/components/customer/address-picker-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAddressStore } from "@/stores/address-store";
import { cn } from "@/lib/utils";

interface AddressManagerProps {
  initialAddresses?: SavedAddressDTO[];
  isDemoMode: boolean;
  selectable?: boolean;
  selectedId?: string | null;
  onSelectAddress?: (address: SavedAddressDTO) => void;
}

export function AddressManager({
  initialAddresses,
  isDemoMode,
  selectable = false,
  selectedId,
  onSelectAddress,
}: AddressManagerProps) {
  const {
    addresses,
    hydrateFromServer,
    setDefaultAddressLocal,
    deleteAddressLocal,
  } = useAddressStore();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [autoDetect, setAutoDetect] = React.useState(false);
  const [editing, setEditing] = React.useState<SavedAddressDTO | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isDemoMode && initialAddresses) {
      hydrateFromServer(initialAddresses);
    }
  }, [isDemoMode, initialAddresses, hydrateFromServer]);

  const handleOpenNew = (detectGps: boolean) => {
    setEditing(null);
    setAutoDetect(detectGps);
    setDialogOpen(true);
  };

  const handleOpenEdit = (addr: SavedAddressDTO) => {
    setEditing(addr);
    setAutoDetect(false);
    setDialogOpen(true);
  };

  const handleSetPrimary = async (addr: SavedAddressDTO) => {
    if (addr.is_default) return;
    setBusyId(addr.id);
    try {
      setDefaultAddressLocal(addr.id);
      if (!isDemoMode) {
        const res = await setDefaultAddressAction(addr.id);
        if (!res.success) {
          toast.error(res.error ?? "Gagal mengubah Alamat Utama.");
          return;
        }
      }
      toast.success(`"${addr.label}" sekarang menjadi satu-satunya Alamat Utama.`);
      onSelectAddress?.({ ...addr, is_default: true });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (addr: SavedAddressDTO) => {
    setBusyId(addr.id);
    try {
      deleteAddressLocal(addr.id);
      if (!isDemoMode) {
        const res = await deleteAddressAction(addr.id);
        if (!res.success) {
          toast.error(res.error ?? "Gagal menghapus alamat.");
          return;
        }
      }
      toast.success(`Alamat "${addr.label}" dihapus.`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-olive-600" />
              Daftar Alamat Pengantaran
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Anda bisa menyimpan banyak alamat. Hanya{" "}
              <strong className="text-forest-900">1 alamat</strong> yang menjadi{" "}
              <strong className="text-forest-900">Alamat Utama</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="accent"
              onClick={() => handleOpenNew(true)}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Deteksi GPS
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleOpenNew(false)}
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Alamat
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {addresses.length === 0 ? (
            <EmptyState
              variant="search"
              title="Belum ada alamat tersimpan"
              description="Deteksi lokasi GPS Anda sekarang atau pilih titik di peta agar driver mudah mengantar pesanan."
              action={
                <Button type="button" onClick={() => handleOpenNew(true)}>
                  <Crosshair className="h-4 w-4" />
                  Deteksi Lokasi Sekarang
                </Button>
              }
            />
          ) : (
            addresses.map((addr) => {
              const isSelected = selectable
                ? selectedId === addr.id
                : addr.is_default;
              return (
                <div
                  key={addr.id}
                  onClick={() => selectable && onSelectAddress?.(addr)}
                  className={cn(
                    "rounded-2xl border p-4 transition-all space-y-2.5",
                    selectable && "cursor-pointer",
                    addr.is_default || isSelected
                      ? "border-olive-600/50 bg-cream-300/45 shadow-brand-xs"
                      : "border-border bg-white hover:bg-cream-100/60"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-bold text-forest-900">
                        {addr.label}
                      </span>
                      {addr.is_default && (
                        <Badge variant="accent" className="text-[11px]">
                          <Star className="h-3 w-3 fill-cream-100" />
                          Alamat Utama
                        </Badge>
                      )}
                      {selectable && isSelected && !addr.is_default && (
                        <Badge variant="secondary" className="text-[11px]">
                          <CheckCircle2 className="h-3 w-3 text-olive-600" />
                          Dipilih
                        </Badge>
                      )}
                    </div>

                    <a
                      href={`https://www.google.com/maps?q=${addr.lat},${addr.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-olive-600 hover:underline"
                    >
                      Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <p className="text-sm text-forest-900/90 leading-snug">
                    {addr.address}
                  </p>

                  {addr.notes && (
                    <p className="text-xs text-muted-foreground">
                      Patokan: {addr.notes}
                    </p>
                  )}

                  <div
                    className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border/60"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      {!addr.is_default ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={busyId === addr.id}
                          onClick={() => handleSetPrimary(addr)}
                        >
                          <Star className="h-3.5 w-3.5 text-olive-600" />
                          Jadikan Alamat Utama
                        </Button>
                      ) : (
                        <span className="text-[11px] font-medium text-olive-600">
                          Digunakan otomatis saat checkout & estimasi ongkir
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEdit(addr)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Hapus alamat ${addr.label}`}
                        disabled={busyId === addr.id}
                        onClick={() => handleDelete(addr)}
                        className="text-brand-danger hover:bg-brand-danger/10 hover:text-brand-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <AddressPickerDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingAddress={editing}
        autoDetectOnOpen={autoDetect}
        isDemoMode={isDemoMode}
      />
    </div>
  );
}

