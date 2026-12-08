"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  Star,
  Trash2,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import { createOrderAction } from "@/app/actions/orders";
import { AddressManager } from "@/components/customer/address-manager";
import { AddressPickerDialog } from "@/components/customer/address-picker-dialog";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { SITE_CONFIG } from "@/config/site";
import {
  EWALLET_DESTINATIONS,
  PAYMENT_OPTIONS,
  type AllowedCustomerPaymentMethod,
} from "@/lib/payments/provider";
import { getPrimaryAddress, useAddressStore } from "@/stores/address-store";
import { useCartStore } from "@/stores/cart-store";
import { useDriverStore } from "@/stores/driver-store";
import { generateOrderCode, useOrdersStore } from "@/stores/orders-store";
import {
  calculateDistanceKm,
  cn,
  formatDistanceKm,
  formatRupiah,
} from "@/lib/utils";

/**
 * Crisp deterministic SVG QRIS Matrix graphic for PADAMARA checkout
 */
function PadamaraQrisCodeSvg({ code }: { code: string }) {
  const cells = React.useMemo(() => {
    const list: Array<{ x: number; y: number }> = [];
    let seed = 0;
    for (let i = 0; i < code.length; i++) {
      seed = (seed * 31 + code.charCodeAt(i)) >>> 0;
    }
    for (let y = 0; y < 17; y++) {
      for (let x = 0; x < 17; x++) {
        // Leave 3 finder corners clear
        const inTopLeft = x < 5 && y < 5;
        const inTopRight = x > 11 && y < 5;
        const inBottomLeft = x < 5 && y > 11;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        if (seed % 2 === 0) {
          list.push({ x, y });
        }
      }
    }
    return list;
  }, [code]);

  return (
    <svg
      viewBox="0 0 190 190"
      className="mx-auto h-48 w-48 rounded-2xl border border-border bg-white p-3 shadow-brand-sm"
      role="img"
      aria-label={`Kode QRIS PADAMARA ${code}`}
    >
      <rect width="190" height="190" fill="#FFFFFF" />
      {/* Finder patterns */}
      {[
        { ox: 10, oy: 10 },
        { ox: 130, oy: 10 },
        { ox: 10, oy: 130 },
      ].map((f, idx) => (
        <g key={idx}>
          <rect
            x={f.ox}
            y={f.oy}
            width="50"
            height="50"
            rx="6"
            fill="none"
            stroke="#1E2E20"
            strokeWidth="7"
          />
          <rect
            x={f.ox + 13}
            y={f.oy + 13}
            width="24"
            height="24"
            rx="3"
            fill="#1E2E20"
          />
        </g>
      ))}
      {/* Data modules */}
      {cells.map((c, idx) => (
        <rect
          key={idx}
          x={10 + c.x * 10}
          y={10 + c.y * 10}
          width="8"
          height="8"
          rx="1.8"
          fill="#1E2E20"
        />
      ))}
    </svg>
  );
}

export function CheckoutView({
  initialAddresses,
  isDemoMode,
}: {
  initialAddresses?: SavedAddressDTO[];
  isDemoMode: boolean;
}) {
  const router = useRouter();
  const { addresses, hydrateFromServer } = useAddressStore();
  const { merchant, items, updateQty, updateNotes, removeItem, clearCart } =
    useCartStore();
  const { addOrderLocal } = useOrdersStore();

  const [hydrated, setHydrated] = React.useState(false);
  const [selectedAddressId, setSelectedAddressId] = React.useState<
    string | null
  >(null);
  const [addressSelectorOpen, setAddressSelectorOpen] = React.useState(false);
  const [gpsPickerOpen, setGpsPickerOpen] = React.useState(false);

  // STRICTLY QRIS or Transfer E-Wallet
  const [paymentMethod, setPaymentMethod] =
    React.useState<AllowedCustomerPaymentMethod>("qris");
  const [selectedEwallet, setSelectedEwallet] = React.useState<
    "dana" | "ovo" | "gopay" | "shopeepay"
  >("dana");

  const [orderNotes, setOrderNotes] = React.useState("");
  const [paymentDialogOpen, setPaymentDialogOpen] = React.useState(false);
  const [previewOrderCode, setPreviewOrderCode] = React.useState("PDM-88291042");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setHydrated(true);
    if (!isDemoMode && initialAddresses) {
      hydrateFromServer(initialAddresses);
    }
  }, [isDemoMode, initialAddresses, hydrateFromServer]);

  const activeAddress = React.useMemo(() => {
    if (!hydrated) return null;
    if (selectedAddressId) {
      const found = addresses.find((a) => a.id === selectedAddressId);
      if (found) return found;
    }
    return getPrimaryAddress(addresses);
  }, [hydrated, addresses, selectedAddressId]);

  if (!hydrated) {
    return (
      <div className="container py-8 max-w-4xl">
        <div className="h-64 animate-pulse rounded-2xl bg-cream-200" />
      </div>
    );
  }

  if (!merchant || items.length === 0) {
    return (
      <div className="container py-8 max-w-2xl animate-fade-up">
        <EmptyState
          variant="cart"
          title="Keranjang belanja masih kosong"
          description="Pilih produk kebutuhan harian dari toko kelontong sekitar kampus untuk mulai memesan."
          action={
            <Button asChild>
              <Link href="/">Belanja di Toko Kelontong</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const distanceKm = calculateDistanceKm(
    merchant.lat,
    merchant.lng,
    activeAddress?.lat ?? SITE_CONFIG.defaultMapCenter.lat,
    activeAddress?.lng ?? SITE_CONFIG.defaultMapCenter.lng
  );
  const deliveryFee =
    SITE_CONFIG.defaultFees.baseDeliveryFee +
    Math.ceil(Math.max(0, distanceKm - 1)) * SITE_CONFIG.defaultFees.perKmFee;
  const serviceFee = SITE_CONFIG.defaultFees.serviceFee;
  const total = subtotal + deliveryFee + serviceFee;

  const activeEwalletDest =
    EWALLET_DESTINATIONS.find((w) => w.id === selectedEwallet) ??
    EWALLET_DESTINATIONS[0]!;

  const handleOpenPaymentSheet = () => {
    if (!activeAddress) {
      toast.error(
        "Silakan deteksi lokasi GPS atau pilih alamat pengantaran terlebih dahulu."
      );
      setGpsPickerOpen(true);
      return;
    }
    setPreviewOrderCode(generateOrderCode());
    setPaymentDialogOpen(true);
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} disalin!`);
    } catch {
      toast.info(`${label}: ${text}`);
    }
  };

  const handleConfirmPaid = async () => {
    if (!activeAddress) return;
    setSubmitting(true);

    try {
      if (isDemoMode) {
        const orderId = `ord-${Date.now()}`;
        addOrderLocal({
          id: orderId,
          orderNumber: previewOrderCode,
          merchantId: merchant.id,
          merchantSlug: merchant.slug,
          merchantName: merchant.name,
          merchantLat: merchant.lat,
          merchantLng: merchant.lng,
          status: "paid",
          paymentMethod,
          ewalletChannel:
            paymentMethod === "ewallet" ? activeEwalletDest.name : null,
          subtotal,
          deliveryFee,
          serviceFee,
          total,
          deliveryLabel: activeAddress.label,
          deliveryAddress: activeAddress.address,
          deliveryLat: activeAddress.lat,
          deliveryLng: activeAddress.lng,
          deliveryNotes: activeAddress.notes,
          items: items.map((i) => ({
            name: i.name,
            price: i.price,
            qty: i.qty,
            imageUrl: i.imageUrl,
            notes: i.notes ?? null,
          })),
          createdAt: new Date().toISOString(),
        });

        useDriverStore.getState().addCustomerOrderLocal({
          id: orderId,
          orderNumber: previewOrderCode,
          merchantName: merchant.name,
          merchantLat: merchant.lat,
          merchantLng: merchant.lng,
          customerName: "Nadia Kusuma",
          customerPhone: "6281234560001",
          deliveryLabel: activeAddress.label,
          deliveryAddress: activeAddress.address,
          deliveryNotes: activeAddress.notes,
          deliveryLat: activeAddress.lat,
          deliveryLng: activeAddress.lng,
          deliveryFee,
          items: items.map((item) => ({
            name: item.name,
            qty: item.qty,
          })),
        });

        clearCart();
        setPaymentDialogOpen(false);
        toast.success(`Pembayaran dikonfirmasi! Kode Pesanan: ${previewOrderCode}`);
        router.push(`/orders/${orderId}`);
        return;
      }

      const res = await createOrderAction({
        merchantId: merchant.id,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          qty: item.qty,
          notes: item.notes ?? null,
        })),
        deliveryLabel: activeAddress.label,
        deliveryAddress: activeAddress.address,
        deliveryLat: activeAddress.lat,
        deliveryLng: activeAddress.lng,
        deliveryNotes: activeAddress.notes,
        paymentMethod,
        ewalletProvider:
          paymentMethod === "ewallet" ? activeEwalletDest.name : null,
        notes: orderNotes.trim() || null,
      });

      if (!res.success || !res.orderId) {
        toast.error(res.error ?? "Gagal membuat pesanan.");
        return;
      }

      const finalOrderNumber = res.orderNumber ?? previewOrderCode;
      addOrderLocal({
        id: res.orderId,
        orderNumber: finalOrderNumber,
        merchantId: merchant.id,
        merchantSlug: merchant.slug,
        merchantName: merchant.name,
        merchantLat: merchant.lat,
        merchantLng: merchant.lng,
        status: "paid",
        paymentMethod,
        ewalletChannel:
          paymentMethod === "ewallet" ? activeEwalletDest.name : null,
        subtotal,
        deliveryFee,
        serviceFee,
        total,
        deliveryLabel: activeAddress.label,
        deliveryAddress: activeAddress.address,
        deliveryLat: activeAddress.lat,
        deliveryLng: activeAddress.lng,
        deliveryNotes: activeAddress.notes,
        items: items.map((i) => ({
          name: i.name,
          price: i.price,
          qty: i.qty,
          imageUrl: i.imageUrl,
          notes: i.notes ?? null,
        })),
        createdAt: new Date().toISOString(),
      });

      clearCart();
      setPaymentDialogOpen(false);
      toast.success(`Pesanan dibuat! Kode Pesanan: ${finalOrderNumber}`, {
        description: res.instructions,
      });
      router.push(`/orders/${res.orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-6 max-w-4xl space-y-6 animate-fade-up">
      <Link
        href={`/toko/${merchant.slug}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke {merchant.name}
      </Link>

      <div>
        <h1 className="font-heading text-2xl font-bold text-forest-900">
          Checkout Pesanan
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Periksa alamat pengantaran dan bayar instan via QRIS atau Transfer
          E-Wallet.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          {/* Delivery Address Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4 text-olive-600" />
                Alamat Pengantaran
              </CardTitle>
              <div className="flex gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="accent"
                  onClick={() => setGpsPickerOpen(true)}
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  GPS Baru
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setAddressSelectorOpen(true)}
                >
                  Ganti
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {activeAddress ? (
                <div className="rounded-2xl border border-olive-600/35 bg-cream-300/40 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-sm font-bold text-forest-900">
                        {activeAddress.label}
                      </span>
                      {activeAddress.is_default && (
                        <Badge variant="accent" className="text-[10px]">
                          <Star className="h-2.5 w-2.5 fill-cream-100" />
                          Alamat Utama
                        </Badge>
                      )}
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${activeAddress.lat},${activeAddress.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-olive-600 hover:underline"
                    >
                      Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="text-sm text-forest-900/90">
                    {activeAddress.address}
                  </p>
                  {activeAddress.notes && (
                    <p className="text-xs text-muted-foreground">
                      Patokan: {activeAddress.notes}
                    </p>
                  )}
                  <p className="text-[11px] text-olive-600 font-semibold pt-1">
                    Jarak dari toko: {formatDistanceKm(distanceKm)}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-olive-600/40 bg-cream-100 p-4 text-center space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Belum ada alamat pengantaran yang dipilih.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setGpsPickerOpen(true)}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    Deteksi Lokasi Saya (GPS)
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Cart Items Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{merchant.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.menuItemId}
                  className="space-y-2 pb-4 border-b border-border/60 last:border-0 last:pb-0"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-cream-200">
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="56px"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading text-sm font-bold text-forest-900">
                        {item.name}
                      </p>
                      <p className="text-xs font-semibold text-olive-600 mt-0.5">
                        {formatRupiah(item.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Kurangi ${item.name}`}
                        onClick={() => updateQty(item.menuItemId, item.qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-white text-forest-900 hover:bg-cream-200"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center text-xs font-bold">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.name}`}
                        onClick={() => updateQty(item.menuItemId, item.qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-900 text-cream-100 hover:bg-forest-700"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Hapus ${item.name}`}
                        onClick={() => removeItem(item.menuItemId)}
                        className="ml-1 flex h-7 w-7 items-center justify-center rounded-lg text-brand-danger hover:bg-brand-danger/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <Input
                    value={item.notes ?? ""}
                    onChange={(e) =>
                      updateNotes(item.menuItemId, e.target.value)
                    }
                    placeholder="Catatan item (opsional)..."
                    className="h-9 text-xs"
                  />
                </div>
              ))}

              <div className="space-y-1.5 pt-2">
                <Label htmlFor="order-notes" className="text-xs">
                  Catatan Tambahan untuk Toko / Driver (Opsional)
                </Label>
                <Textarea
                  id="order-notes"
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Misal: Tolong pakai kantong belanja ramah lingkungan..."
                  className="min-h-[68px] text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Payment (QRIS & Transfer E-Wallet ONLY) & Summary */}
        <div className="lg:col-span-5 space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Wallet className="h-4 w-4 text-olive-600" />
                Metode Pembayaran Non-Tunai
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Pembayaran pesanan hanya tersedia via QRIS & Transfer E-Wallet.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.method;
                const Icon = opt.method === "qris" ? QrCode : Wallet;
                return (
                  <div key={opt.method} className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod(opt.method)}
                      className={cn(
                        "w-full rounded-xl border p-3.5 text-left transition-all flex items-start justify-between gap-2",
                        selected
                          ? "border-olive-600 bg-cream-300/55 shadow-brand-xs"
                          : "border-border bg-white hover:bg-cream-100"
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                            selected
                              ? "bg-forest-900 text-cream-100"
                              : "bg-cream-200 text-forest-900"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-forest-900">
                            {opt.label}
                          </p>
                          <p className="text-[11px] text-muted-foreground leading-snug">
                            {opt.description}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={selected ? "accent" : "secondary"}
                        className="shrink-0 text-[10px]"
                      >
                        {opt.badge}
                      </Badge>
                    </button>

                    {/* E-Wallet Provider Sub-Picker */}
                    {opt.method === "ewallet" && selected && (
                      <div className="grid grid-cols-2 gap-2 pl-2 animate-fade-up">
                        {EWALLET_DESTINATIONS.map((wallet) => (
                          <button
                            key={wallet.id}
                            type="button"
                            onClick={() => setSelectedEwallet(wallet.id)}
                            className={cn(
                              "rounded-xl border px-3 py-2 text-xs font-semibold transition-all text-left flex items-center justify-between",
                              selectedEwallet === wallet.id
                                ? "border-forest-900 bg-forest-900 text-cream-100"
                                : "border-border bg-white text-forest-900 hover:bg-cream-200"
                            )}
                          >
                            <span>{wallet.name}</span>
                            {selectedEwallet === wallet.id && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-cream-300" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Price Breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Ringkasan Pembayaran</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>
                  Subtotal ({items.reduce((s, i) => s + i.qty, 0)} item)
                </span>
                <span className="font-medium text-forest-900">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Ongkos Kirim ({formatDistanceKm(distanceKm)})</span>
                <span className="font-medium text-forest-900">
                  {formatRupiah(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Biaya Layanan</span>
                <span className="font-medium text-forest-900">
                  {formatRupiah(serviceFee)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-base font-extrabold text-forest-900">
                <span>Total Bayar</span>
                <span className="font-heading text-lg text-olive-600">
                  {formatRupiah(total)}
                </span>
              </div>

              <Button
                type="button"
                size="lg"
                className="w-full mt-2"
                onClick={handleOpenPaymentSheet}
              >
                {paymentMethod === "qris" ? (
                  <>
                    <QrCode className="h-4 w-4" />
                    Bayar Sekarang via QRIS
                  </>
                ) : (
                  <>
                    <Wallet className="h-4 w-4" />
                    Bayar via Transfer {activeEwalletDest.name}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* QRIS / Transfer E-Wallet Interactive Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {paymentMethod === "qris"
                ? "Scan Kode QRIS PADAMARA"
                : `Transfer ke ${activeEwalletDest.name}`}
            </DialogTitle>
            <DialogDescription>
              Kode Pesanan Anda:{" "}
              <strong className="font-mono text-forest-900">
                {previewOrderCode}
              </strong>
            </DialogDescription>
          </DialogHeader>

          {paymentMethod === "qris" ? (
            <div className="space-y-4 text-center py-1">
              <div className="rounded-2xl border border-border bg-cream-100/80 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-forest-900">
                  <span>QRIS STANDAR PEMBAYARAN NASIONAL</span>
                  <Badge variant="accent">NMID: ID1026PADAMARA</Badge>
                </div>
                <PadamaraQrisCodeSvg code={previewOrderCode} />
                <div>
                  <p className="text-xs text-muted-foreground">Total Tagihan</p>
                  <p className="font-heading text-2xl font-extrabold text-forest-900">
                    {formatRupiah(total)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Buka aplikasi Mobile Banking atau E-Wallet Anda, scan QR di
                atas, lalu klik tombol konfirmasi di bawah.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5 py-1">
              <div className="rounded-2xl border border-olive-600/30 bg-cream-100 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Tujuan E-Wallet
                  </span>
                  <Badge variant="default">{activeEwalletDest.name}</Badge>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 border border-border">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Nomor {activeEwalletDest.name} ({activeEwalletDest.accountHolder})
                    </p>
                    <p className="font-mono text-base font-bold text-forest-900">
                      {activeEwalletDest.accountNumber}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handleCopyText(
                        activeEwalletDest.accountNumber.replace(/-/g, ""),
                        `Nomor ${activeEwalletDest.name}`
                      )
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </Button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 border border-border">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Nominal Transfer Tepat
                    </p>
                    <p className="font-heading text-lg font-extrabold text-olive-600">
                      {formatRupiah(total)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handleCopyText(String(total), "Nominal transfer")
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </Button>
                </div>
              </div>

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-olive-600 shrink-0" />
                Cantumkan berita transfer <strong>{previewOrderCode}</strong>{" "}
                bila diperlukan.
              </p>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPaymentDialogOpen(false)}
            >
              Kembali
            </Button>
            <Button
              type="button"
              variant="success"
              disabled={submitting}
              onClick={handleConfirmPaid}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Saya Sudah Bayar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Choose from Saved Addresses Dialog */}
      <Dialog open={addressSelectorOpen} onOpenChange={setAddressSelectorOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pilih atau Tambah Alamat</DialogTitle>
            <DialogDescription>
              Pilih salah satu alamat tersimpan atau tambahkan alamat baru
              menggunakan GPS.
            </DialogDescription>
          </DialogHeader>
          <AddressManager
            initialAddresses={initialAddresses}
            isDemoMode={isDemoMode}
            selectable
            selectedId={activeAddress?.id ?? null}
            onSelectAddress={(addr) => {
              setSelectedAddressId(addr.id);
              setAddressSelectorOpen(false);
              toast.success(`Alamat pengantaran dipilih: ${addr.label}`);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Quick GPS Detect Dialog */}
      <AddressPickerDialog
        open={gpsPickerOpen}
        onOpenChange={setGpsPickerOpen}
        autoDetectOnOpen
        isDemoMode={isDemoMode}
        onSaved={(saved) => setSelectedAddressId(saved.id)}
      />
    </div>
  );
}
