"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  Check,
  CheckCheck,
  Clock,
  GraduationCap,
  Loader2,
  MapPin,
  Package,
  Store,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  approveMenuItemAction,
  bulkApproveMenuItemsAction,
  rejectMenuItemAction,
  reviewDriverAction,
  reviewMerchantAction,
} from "@/app/actions/admin-approvals";
import { EmptyState } from "@/components/shared/empty-state";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DEMO_STORAGE_KEYS,
  type MerchantMenuItemDTO,
} from "@/lib/merchant-demo-data";
import { formatDateID, formatRupiah } from "@/lib/utils";

export interface PendingProductReviewDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  merchant_name: string;
  created_at: string;
}

export interface PendingMerchantReviewDTO {
  id: string;
  name: string;
  owner_name: string;
  category: string;
  address: string;
  description: string;
  cover_url: string | null;
  logo_url: string | null;
  created_at: string;
}

export interface PendingDriverReviewDTO {
  id: string;
  full_name: string;
  phone: string | null;
  student_id: string;
  university: string;
  ktm_signed_url: string | null;
  created_at: string;
}

export interface AuditEntryDTO {
  id: string;
  entity: "Produk" | "Toko" | "Driver";
  title: string;
  decision: "Disetujui" | "Ditolak";
  reviewer: string;
  reviewed_at: string;
  reason?: string | null;
}

interface AdminApprovalQueueProps {
  initialProducts: PendingProductReviewDTO[];
  initialMerchants: PendingMerchantReviewDTO[];
  initialDrivers: PendingDriverReviewDTO[];
  initialAuditLog: AuditEntryDTO[];
  isDemoMode: boolean;
}

type RejectTarget =
  | { kind: "product"; id: string; title: string }
  | { kind: "merchant"; id: string; title: string }
  | { kind: "driver"; id: string; title: string };

export function AdminApprovalQueue({
  initialProducts,
  initialMerchants,
  initialDrivers,
  initialAuditLog,
  isDemoMode,
}: AdminApprovalQueueProps) {
  const router = useRouter();
  const [products, setProducts] =
    React.useState<PendingProductReviewDTO[]>(initialProducts);
  const [merchants, setMerchants] =
    React.useState<PendingMerchantReviewDTO[]>(initialMerchants);
  const [drivers, setDrivers] =
    React.useState<PendingDriverReviewDTO[]>(initialDrivers);
  const [auditLog, setAuditLog] =
    React.useState<AuditEntryDTO[]>(initialAuditLog);

  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = React.useState(false);

  // Reject Dialog state
  const [rejectTarget, setRejectTarget] = React.useState<RejectTarget | null>(
    null
  );
  const [rejectReason, setRejectReason] = React.useState("");
  const [rejectError, setRejectError] = React.useState<string | null>(null);
  const [rejectSubmitting, setRejectSubmitting] = React.useState(false);

  // In demo mode, pull any newly added pending products from merchant localStorage too
  React.useEffect(() => {
    if (!isDemoMode) return;
    try {
      const savedProducts = localStorage.getItem(DEMO_STORAGE_KEYS.products);
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts) as MerchantMenuItemDTO[];
        const pendingFromMerchant: PendingProductReviewDTO[] = parsed
          .filter((item) => item.approval_status === "pending")
          .map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            price: item.price,
            image_url: item.image_url,
            merchant_name: "Toko Kelontong Padamara",
            created_at: item.created_at,
          }));
        setProducts(pendingFromMerchant);
      }
    } catch {
      // Ignore storage error
    }
  }, [isDemoMode]);

  const syncDemoMerchantProductStatus = (
    ids: string[],
    status: "approved" | "rejected",
    reason?: string
  ) => {
    if (!isDemoMode) return;
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.products);
      if (!saved) return;
      const parsed = JSON.parse(saved) as MerchantMenuItemDTO[];
      const idSet = new Set(ids);
      const updated = parsed.map((item) =>
        idSet.has(item.id)
          ? {
              ...item,
              approval_status: status,
              rejection_reason: status === "rejected" ? (reason ?? null) : null,
              reviewed_at: new Date().toISOString(),
            }
          : item
      );
      localStorage.setItem(DEMO_STORAGE_KEYS.products, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === products.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.id));
    }
  };

  const handleApproveProduct = async (item: PendingProductReviewDTO) => {
    setBusyId(item.id);
    try {
      if (isDemoMode) {
        syncDemoMerchantProductStatus([item.id], "approved");
        setProducts((prev) => prev.filter((p) => p.id !== item.id));
        setSelectedIds((prev) => prev.filter((x) => x !== item.id));
        setAuditLog((prev) => [
          {
            id: `audit-${Date.now()}`,
            entity: "Produk",
            title: item.name,
            decision: "Disetujui",
            reviewer: "Admin Padamara",
            reviewed_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        toast.success(`Produk "${item.name}" disetujui!`);
        return;
      }

      const res = await approveMenuItemAction(item.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menyetujui produk.");
        return;
      }
      toast.success(res.message ?? "Produk disetujui.");
      setProducts((prev) => prev.filter((p) => p.id !== item.id));
      setSelectedIds((prev) => prev.filter((x) => x !== item.id));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      if (isDemoMode) {
        const approvedItems = products.filter((p) =>
          selectedIds.includes(p.id)
        );
        syncDemoMerchantProductStatus(selectedIds, "approved");
        setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        setAuditLog((prev) => [
          ...approvedItems.map((item) => ({
            id: `audit-${item.id}-${Date.now()}`,
            entity: "Produk" as const,
            title: item.name,
            decision: "Disetujui" as const,
            reviewer: "Admin Padamara",
            reviewed_at: new Date().toISOString(),
          })),
          ...prev,
        ]);
        toast.success(`${selectedIds.length} produk berhasil disetujui massal!`);
        setSelectedIds([]);
        return;
      }

      const res = await bulkApproveMenuItemsAction(selectedIds);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menyetujui massal.");
        return;
      }
      toast.success(res.message ?? "Produk disetujui massal.");
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
      router.refresh();
    } finally {
      setBulkBusy(false);
    }
  };

  const handleApproveMerchant = async (merchant: PendingMerchantReviewDTO) => {
    setBusyId(merchant.id);
    try {
      if (isDemoMode) {
        setMerchants((prev) => prev.filter((m) => m.id !== merchant.id));
        setAuditLog((prev) => [
          {
            id: `audit-${Date.now()}`,
            entity: "Toko",
            title: merchant.name,
            decision: "Disetujui",
            reviewer: "Admin Padamara",
            reviewed_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        toast.success(`Toko "${merchant.name}" diverifikasi!`);
        return;
      }

      const res = await reviewMerchantAction(merchant.id, true);
      if (!res.success) {
        toast.error(res.error ?? "Gagal memverifikasi toko.");
        return;
      }
      toast.success(res.message ?? "Toko diverifikasi.");
      setMerchants((prev) => prev.filter((m) => m.id !== merchant.id));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveDriver = async (driver: PendingDriverReviewDTO) => {
    setBusyId(driver.id);
    try {
      if (isDemoMode) {
        setDrivers((prev) => prev.filter((d) => d.id !== driver.id));
        setAuditLog((prev) => [
          {
            id: `audit-${Date.now()}`,
            entity: "Driver",
            title: `${driver.full_name} (${driver.student_id})`,
            decision: "Disetujui",
            reviewer: "Admin Padamara",
            reviewed_at: new Date().toISOString(),
          },
          ...prev,
        ]);
        toast.success(`Driver "${driver.full_name}" diverifikasi!`);
        return;
      }

      const res = await reviewDriverAction(driver.id, true);
      if (!res.success) {
        toast.error(res.error ?? "Gagal memverifikasi driver.");
        return;
      }
      toast.success(res.message ?? "Driver diverifikasi.");
      setDrivers((prev) => prev.filter((d) => d.id !== driver.id));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const openRejectDialog = (target: RejectTarget) => {
    setRejectTarget(target);
    setRejectReason("");
    setRejectError(null);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;

    const trimmed = rejectReason.trim();
    if (trimmed.length < 10) {
      setRejectError("Alasan penolakan wajib diisi minimal 10 karakter.");
      return;
    }

    setRejectSubmitting(true);
    setRejectError(null);

    try {
      if (isDemoMode) {
        if (rejectTarget.kind === "product") {
          syncDemoMerchantProductStatus([rejectTarget.id], "rejected", trimmed);
          setProducts((prev) => prev.filter((p) => p.id !== rejectTarget.id));
          setSelectedIds((prev) => prev.filter((x) => x !== rejectTarget.id));
        } else if (rejectTarget.kind === "merchant") {
          setMerchants((prev) => prev.filter((m) => m.id !== rejectTarget.id));
        } else {
          setDrivers((prev) => prev.filter((d) => d.id !== rejectTarget.id));
        }

        setAuditLog((prev) => [
          {
            id: `audit-${Date.now()}`,
            entity:
              rejectTarget.kind === "product"
                ? "Produk"
                : rejectTarget.kind === "merchant"
                  ? "Toko"
                  : "Driver",
            title: rejectTarget.title,
            decision: "Ditolak",
            reviewer: "Admin Padamara",
            reviewed_at: new Date().toISOString(),
            reason: trimmed,
          },
          ...prev,
        ]);
        toast.success(`"${rejectTarget.title}" ditolak dengan catatan.`);
        setRejectTarget(null);
        return;
      }

      const res =
        rejectTarget.kind === "product"
          ? await rejectMenuItemAction(rejectTarget.id, trimmed)
          : rejectTarget.kind === "merchant"
            ? await reviewMerchantAction(rejectTarget.id, false, trimmed)
            : await reviewDriverAction(rejectTarget.id, false, trimmed);

      if (!res.success) {
        setRejectError(res.error ?? "Gagal menolak pengajuan.");
        return;
      }

      toast.success(res.message ?? "Pengajuan ditolak.");
      if (rejectTarget.kind === "product") {
        setProducts((prev) => prev.filter((p) => p.id !== rejectTarget.id));
      } else if (rejectTarget.kind === "merchant") {
        setMerchants((prev) => prev.filter((m) => m.id !== rejectTarget.id));
      } else {
        setDrivers((prev) => prev.filter((d) => d.id !== rejectTarget.id));
      }
      setRejectTarget(null);
      router.refresh();
    } finally {
      setRejectSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Antrean Persetujuan Admin
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tinjau produk toko kelontong, verifikasi mitra toko baru, dan cek
            KTM driver mahasiswa.
          </p>
        </div>
        <Badge variant="warning" className="self-start sm:self-auto px-3 py-1">
          <Clock className="h-3.5 w-3.5" />
          {products.length + merchants.length + drivers.length} Menunggu Tinjauan
        </Badge>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="w-full sm:w-auto justify-start">
          <TabsTrigger value="products" className="gap-2">
            <Package className="h-4 w-4" />
            Produk ({products.length})
          </TabsTrigger>
          <TabsTrigger value="merchants" className="gap-2">
            <Store className="h-4 w-4" />
            Toko ({merchants.length})
          </TabsTrigger>
          <TabsTrigger value="drivers" className="gap-2">
            <Bike className="h-4 w-4" />
            Driver ({drivers.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PRODUCTS */}
        <TabsContent value="products" className="space-y-4">
          {products.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-brand-xs">
              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-forest-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={
                    products.length > 0 &&
                    selectedIds.length === products.length
                  }
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-border accent-olive-600"
                />
                Pilih semua ({selectedIds.length}/{products.length})
              </label>

              <Button
                type="button"
                variant="success"
                size="sm"
                disabled={selectedIds.length === 0 || bulkBusy}
                onClick={handleBulkApprove}
              >
                {bulkBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCheck className="h-4 w-4" />
                )}
                Setujui Terpilih ({selectedIds.length})
              </Button>
            </div>
          )}

          {products.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Antrean produk kosong"
              description="Semua pengajuan produk kelontong telah ditinjau."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {products.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <CardContent className="p-4 flex flex-col sm:flex-row gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${item.name}`}
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        className="mt-1 h-4 w-4 rounded border-border accent-olive-600"
                      />
                      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-cream-200">
                        <SafeImage
                          src={item.image_url}
                          alt={item.name}
                          fill
                          sizes="96px"
                        />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Badge variant="secondary" className="mb-1 text-[11px]">
                            {item.merchant_name}
                          </Badge>
                          <h3 className="font-heading text-base font-bold text-forest-900">
                            {item.name}
                          </h3>
                        </div>
                        <p className="font-heading text-sm font-extrabold text-olive-600 whitespace-nowrap">
                          {formatRupiah(item.price)}
                        </p>
                      </div>

                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                        {item.description}
                      </p>

                      <p className="text-[11px] text-muted-foreground">
                        Diajukan: {formatDateID(item.created_at)}
                      </p>

                      <div className="flex gap-2 pt-1">
                        <Button
                          type="button"
                          variant="success"
                          size="sm"
                          className="flex-1"
                          disabled={busyId === item.id}
                          onClick={() => handleApproveProduct(item)}
                        >
                          {busyId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Setujui
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="flex-1"
                          disabled={busyId === item.id}
                          onClick={() =>
                            openRejectDialog({
                              kind: "product",
                              id: item.id,
                              title: item.name,
                            })
                          }
                        >
                          <X className="h-3.5 w-3.5" />
                          Tolak
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 2: MERCHANTS */}
        <TabsContent value="merchants" className="space-y-4">
          {merchants.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Tidak ada pendaftaran toko baru"
              description="Seluruh pendaftaran mitra toko kelontong telah diproses."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {merchants.map((merchant) => (
                <Card key={merchant.id} className="overflow-hidden">
                  <div className="relative h-32 w-full bg-cream-200">
                    <SafeImage
                      src={merchant.cover_url}
                      alt={merchant.name}
                      fill
                      sizes="500px"
                    />
                  </div>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-base font-bold text-forest-900">
                          {merchant.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Pemilik: {merchant.owner_name}
                        </p>
                      </div>
                      <Badge variant="secondary">{merchant.category}</Badge>
                    </div>
                    <p className="text-xs text-forest-900/80 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-olive-600 shrink-0" />
                      {merchant.address}
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {merchant.description}
                    </p>
                    <div className="flex gap-2 pt-2">
                      <Button
                        type="button"
                        variant="success"
                        size="sm"
                        className="flex-1"
                        disabled={busyId === merchant.id}
                        onClick={() => handleApproveMerchant(merchant)}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Verifikasi Toko
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        disabled={busyId === merchant.id}
                        onClick={() =>
                          openRejectDialog({
                            kind: "merchant",
                            id: merchant.id,
                            title: merchant.name,
                          })
                        }
                      >
                        <X className="h-3.5 w-3.5" />
                        Tolak
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* TAB 3: DRIVERS */}
        <TabsContent value="drivers" className="space-y-4">
          {drivers.length === 0 ? (
            <EmptyState
              variant="inbox"
              title="Tidak ada pendaftaran driver baru"
              description="Seluruh pendaftaran driver mahasiswa telah diverifikasi."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {drivers.map((driver) => (
                <Card key={driver.id} className="overflow-hidden">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-base font-bold text-forest-900">
                          {driver.full_name}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <GraduationCap className="h-3.5 w-3.5 text-olive-600" />
                          {driver.university} · NIM {driver.student_id}
                        </p>
                      </div>
                      <Badge variant="warning">Cek KTM</Badge>
                    </div>

                    <div className="relative h-44 w-full overflow-hidden rounded-xl border border-border bg-cream-200">
                      <SafeImage
                        src={driver.ktm_signed_url}
                        alt={`Foto KTM ${driver.full_name}`}
                        fill
                        sizes="460px"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="success"
                        size="sm"
                        className="flex-1"
                        disabled={busyId === driver.id}
                        onClick={() => handleApproveDriver(driver)}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Verifikasi Driver
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        disabled={busyId === driver.id}
                        onClick={() =>
                          openRejectDialog({
                            kind: "driver",
                            id: driver.id,
                            title: driver.full_name,
                          })
                        }
                      >
                        <X className="h-3.5 w-3.5" />
                        Tolak
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Audit Trail */}
      {auditLog.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Riwayat Tinjauan Terbaru (Audit Trail)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {auditLog.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border/70 bg-cream-100/50 px-3.5 py-2.5 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{entry.entity}</Badge>
                    <span className="font-semibold text-forest-900">
                      {entry.title}
                    </span>
                    <Badge
                      variant={
                        entry.decision === "Disetujui" ? "success" : "danger"
                      }
                    >
                      {entry.decision}
                    </Badge>
                  </div>
                  {entry.reason && (
                    <p className="text-brand-danger">Alasan: {entry.reason}</p>
                  )}
                </div>
                <p className="text-muted-foreground whitespace-nowrap">
                  oleh <strong>{entry.reviewer}</strong> ·{" "}
                  {formatDateID(entry.reviewed_at)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Reject Reason Dialog */}
      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => !open && setRejectTarget(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tolak Pengajuan</DialogTitle>
            <DialogDescription>
              Tuliskan alasan penolakan yang jelas untuk{" "}
              <strong>{rejectTarget?.title}</strong> (minimal 10 karakter).
              Alasan ini akan langsung ditampilkan kepada pemohon.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleConfirmReject} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reject-reason">Alasan Penolakan</Label>
              <Textarea
                id="reject-reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Contoh: Foto produk kurang jelas dan ukuran kemasan (gram/liter) belum tercantum."
                required
              />
              {rejectError && (
                <p className="text-xs text-brand-danger">{rejectError}</p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={rejectSubmitting}
              >
                {rejectSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Kirim Penolakan"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

