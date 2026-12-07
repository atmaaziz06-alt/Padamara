"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  LogIn,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useCustomerAuth } from "@/components/customer/customer-auth-context";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  CatalogMerchantDTO,
  CatalogProductDTO,
} from "@/lib/catalog-data";
import { SITE_CONFIG } from "@/config/site";
import {
  DEMO_STORAGE_KEYS,
  type MerchantProfileDTO,
} from "@/lib/merchant-demo-data";
import { getPrimaryAddress, useAddressStore } from "@/stores/address-store";
import { useCartStore } from "@/stores/cart-store";
import {
  calculateDistanceKm,
  formatDistanceKm,
  formatRupiah,
} from "@/lib/utils";

export function StoreDetailView({
  merchant: initialMerchant,
}: {
  merchant: CatalogMerchantDTO;
}) {
  const router = useRouter();
  const [merchant, setMerchant] =
    React.useState<CatalogMerchantDTO>(initialMerchant);
  const { isAuthenticated } = useCustomerAuth();
  const { addresses } = useAddressStore();
  const {
    merchant: cartMerchant,
    items: cartItems,
    addItem,
    replaceCartWithItem,
    updateQty,
  } = useCartStore();

  const [selectedCategory, setSelectedCategory] = React.useState<string>("Semua");
  const [conflictProduct, setConflictProduct] =
    React.useState<CatalogProductDTO | null>(null);
  const [loginPromptOpen, setLoginPromptOpen] = React.useState(false);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setHydrated(true);
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.profile);
      if (!saved || merchant.slug !== "toko-kelontong-padamara") return;
      const profile = JSON.parse(saved) as MerchantProfileDTO;
      setMerchant((current) => ({
        ...current,
        name: profile.name,
        category: profile.category,
        address: profile.address,
        description: profile.description,
        cover_url: profile.cover_url ?? current.cover_url,
        logo_url: profile.logo_url ?? current.logo_url,
        is_open: profile.is_open,
      }));
    } catch {
      // Ignore invalid demo storage.
    }
  }, [merchant.slug]);

  const primaryAddr =
    hydrated && isAuthenticated ? getPrimaryAddress(addresses) : null;
  const distanceKm = calculateDistanceKm(
    merchant.lat,
    merchant.lng,
    primaryAddr?.lat ?? SITE_CONFIG.defaultMapCenter.lat,
    primaryAddr?.lng ?? SITE_CONFIG.defaultMapCenter.lng
  );
  const estimatedDeliveryFee =
    SITE_CONFIG.defaultFees.baseDeliveryFee +
    Math.ceil(Math.max(0, distanceKm - 1)) * SITE_CONFIG.defaultFees.perKmFee;

  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(merchant.products.map((p) => p.category_name))
    );
    return ["Semua", ...unique];
  }, [merchant.products]);

  const visibleProducts = React.useMemo(() => {
    if (selectedCategory === "Semua") return merchant.products;
    return merchant.products.filter(
      (p) => p.category_name === selectedCategory
    );
  }, [merchant.products, selectedCategory]);

  const getQtyInCart = (productId: string) => {
    if (!hydrated || !isAuthenticated || cartMerchant?.id !== merchant.id) {
      return 0;
    }
    return cartItems.find((i) => i.menuItemId === productId)?.qty ?? 0;
  };

  const handleAdd = (product: CatalogProductDTO) => {
    // STRICT RULE: Must log in as Customer before adding items to cart
    if (!isAuthenticated) {
      setLoginPromptOpen(true);
      toast.info(
        "Silakan masuk sebagai Pelanggan terlebih dahulu sebelum menambahkan barang ke keranjang."
      );
      return;
    }

    if (!merchant.is_open) {
      toast.error("Maaf, toko sedang tutup saat ini.");
      return;
    }

    const res = addItem(
      {
        id: merchant.id,
        slug: merchant.slug,
        name: merchant.name,
        lat: merchant.lat,
        lng: merchant.lng,
      },
      {
        menuItemId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.image_url,
      }
    );

    if (res.conflict) {
      setConflictProduct(product);
      return;
    }

    toast.success(`"${product.name}" ditambahkan ke keranjang.`);
  };

  const handleReplaceCart = () => {
    if (!conflictProduct) return;
    replaceCartWithItem(
      {
        id: merchant.id,
        slug: merchant.slug,
        name: merchant.name,
        lat: merchant.lat,
        lng: merchant.lng,
      },
      {
        menuItemId: conflictProduct.id,
        name: conflictProduct.name,
        price: conflictProduct.price,
        imageUrl: conflictProduct.image_url,
      }
    );
    toast.success(
      `Keranjang diganti ke ${merchant.name} dengan "${conflictProduct.name}".`
    );
    setConflictProduct(null);
  };

  return (
    <div className="container py-5 sm:py-6 space-y-6 animate-fade-up">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900/75 hover:text-forest-900 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Daftar Toko
      </Link>

      {/* Storefront Hero Banner */}
      <Card className="overflow-hidden shadow-brand-md">
        <div className="relative h-48 sm:h-64 w-full bg-cream-200">
          <SafeImage
            src={merchant.cover_url}
            alt={merchant.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1200px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/25 to-transparent" />
          <div className="absolute left-4 top-4">
            <Badge
              variant={merchant.is_open ? "success" : "secondary"}
              className="bg-white/95 backdrop-blur-sm"
            >
              {merchant.is_open ? "Buka Sekarang" : "Sedang Tutup"}
            </Badge>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-end gap-4">
            <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-brand-md">
              <SafeImage
                src={merchant.logo_url}
                alt={`Logo ${merchant.name}`}
                fill
                sizes="80px"
              />
            </div>
            <div className="min-w-0 text-cream-100">
              <Badge className="bg-olive-600 text-cream-100 border-0 mb-1">
                {merchant.category}
              </Badge>
              <h1 className="font-heading text-xl sm:text-2xl font-extrabold truncate">
                {merchant.name}
              </h1>
              <p className="text-xs text-cream-100/85 truncate mt-0.5">
                {merchant.address}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-white space-y-3">
          <p className="text-sm text-forest-900/85 leading-relaxed">
            {merchant.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground pt-1 border-t border-border/60">
            <span className="inline-flex items-center gap-1 font-semibold text-forest-900">
              <Star className="h-3.5 w-3.5 fill-olive-600 text-olive-600" />
              {merchant.rating_avg.toFixed(1)} ({merchant.rating_count} ulasan)
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-olive-600" />
              {formatDistanceKm(distanceKm)} dari{" "}
              {primaryAddr?.label ?? "area kampus"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-olive-600" />
              Estimasi 12–20 mnt · Ongkir {formatRupiah(estimatedDeliveryFee)}
            </span>
          </div>
        </div>
      </Card>

      {/* Sticky Category Tabs */}
      <div className="sticky top-16 z-20 -mx-4 px-4 py-2.5 bg-cream-100/95 backdrop-blur-md border-b border-border/60 flex gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={
              selectedCategory === cat
                ? "shrink-0 rounded-full bg-forest-900 px-4 py-1.5 text-xs font-semibold text-cream-100 shadow-brand-xs transition-all"
                : "shrink-0 rounded-full bg-cream-200 px-4 py-1.5 text-xs font-medium text-forest-900 hover:bg-cream-300 transition-all"
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid with Add-to-Cart Steppers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.map((product) => {
          const qty = getQtyInCart(product.id);
          return (
            <Card
              key={product.id}
              className="overflow-hidden flex flex-col justify-between hover-lift"
            >
              <div className="flex gap-3.5 p-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-cream-200">
                  <SafeImage
                    src={product.image_url}
                    alt={product.name}
                    fill
                    sizes="96px"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h2 className="font-heading text-sm font-bold text-forest-900 line-clamp-2">
                      {product.name}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <p className="font-heading text-sm font-extrabold text-olive-600">
                      {formatRupiah(product.price)}
                    </p>

                    {qty > 0 ? (
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-olive-600/30 bg-cream-300/70 p-1 animate-scale-in">
                        <button
                          type="button"
                          aria-label={`Kurangi ${product.name}`}
                          onClick={() => updateQty(product.id, qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-forest-900 transition-colors hover:bg-cream-200 active:scale-95"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold text-forest-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah ${product.name}`}
                          onClick={() => updateQty(product.id, qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-900 text-cream-100 transition-colors hover:bg-forest-700 active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        disabled={!merchant.is_open}
                        onClick={() => handleAdd(product)}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        Tambah
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Login Required Prompt Dialog */}
      <Dialog open={loginPromptOpen} onOpenChange={setLoginPromptOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Masuk sebagai Pelanggan Terlebih Dahulu</DialogTitle>
            <DialogDescription>
              Untuk menambahkan produk ke keranjang dan melanjutkan checkout,
              silakan masuk ke akun Pelanggan PADAMARA Anda.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLoginPromptOpen(false)}
            >
              Nanti Saja
            </Button>
            <Button
              type="button"
              onClick={() =>
                router.push(
                  `/login?next=${encodeURIComponent(`/toko/${merchant.slug}`)}`
                )
              }
            >
              <LogIn className="h-4 w-4" />
              Masuk Pelanggan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Single-Merchant Conflict Dialog */}
      <Dialog
        open={Boolean(conflictProduct)}
        onOpenChange={(open) => !open && setConflictProduct(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Ganti Toko di Keranjang?</DialogTitle>
            <DialogDescription>
              Keranjang Anda saat ini berisi produk dari{" "}
              <strong>{cartMerchant?.name}</strong>. Satu pesanan hanya dapat
              berasal dari satu toko kelontong. Hapus isi keranjang sebelumnya
              dan mulai pesanan dari <strong>{merchant.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConflictProduct(null)}
            >
              Batal
            </Button>
            <Button type="button" onClick={handleReplaceCart}>
              Ya, Ganti Keranjang
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
