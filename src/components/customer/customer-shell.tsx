"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Home,
  LogIn,
  PackageSearch,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { toast } from "sonner";
import type { SavedAddressDTO } from "@/app/actions/addresses";
import {
  CustomerAuthProvider,
  type CustomerAuthInfo,
} from "@/components/customer/customer-auth-context";
import { LocationHeaderPicker } from "@/components/customer/location-header-picker";
import { Logo } from "@/components/shared/logo";
import { SafeImage } from "@/components/shared/safe-image";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";
import { useCartStore } from "@/stores/cart-store";
import { isOrderInProgress, useOrdersStore } from "@/stores/orders-store";
import { cn, formatRupiah } from "@/lib/utils";

export function CustomerShell({
  children,
  authInfo,
  initialAddresses,
  isDemoMode = true,
}: {
  children: React.ReactNode;
  authInfo: CustomerAuthInfo;
  initialAddresses?: SavedAddressDTO[];
  isDemoMode?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [hydrated, setHydrated] = React.useState(false);

  const { items, merchant } = useCartStore();
  const { orders } = useOrdersStore();

  React.useEffect(() => {
    setHydrated(true);
  }, []);

  const totalQty =
    hydrated && authInfo.isAuthenticated
      ? items.reduce((sum, i) => sum + i.qty, 0)
      : 0;
  const subtotal =
    hydrated && authInfo.isAuthenticated
      ? items.reduce((sum, i) => sum + i.price * i.qty, 0)
      : 0;
  const activeOrdersCount =
    hydrated && authInfo.isAuthenticated
      ? orders.filter((o) => isOrderInProgress(o.status)).length
      : 0;

  const showStickyCart =
    authInfo.isAuthenticated &&
    totalQty > 0 &&
    !pathname.startsWith("/cart/checkout");

  const navItems = React.useMemo(
    () => [
      { href: "/", label: "Beranda", icon: Home, exact: true, badge: 0 },
      { href: "/search", label: "Cari", icon: Search, exact: false, badge: 0 },
      {
        href: "/orders",
        label: "Lacak Pesanan",
        icon: PackageSearch,
        exact: false,
        badge: activeOrdersCount,
      },
      authInfo.isAuthenticated
        ? {
            href: "/profile",
            label: "Profil",
            icon: User,
            exact: false,
            badge: 0,
          }
        : {
            href: "/login",
            label: "Masuk",
            icon: LogIn,
            exact: true,
            badge: 0,
          },
    ],
    [activeOrdersCount, authInfo.isAuthenticated]
  );

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleCartClick = (e: React.MouseEvent) => {
    if (!authInfo.isAuthenticated) {
      e.preventDefault();
      toast.info(
        "Silakan masuk sebagai Pelanggan terlebih dahulu untuk melihat keranjang & checkout."
      );
      router.push("/login?next=/cart/checkout");
    }
  };

  return (
    <CustomerAuthProvider value={authInfo}>
      <div className="min-h-screen bg-paper-grain text-forest-900 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-40 border-b border-border/70 bg-cream-100/95 backdrop-blur-md transition-shadow">
          <div className="container flex h-16 items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <Link
                href="/"
                aria-label="Beranda PADAMARA"
                className="flex items-center gap-2 shrink-0 rounded-xl py-1 transition-transform active:scale-95"
              >
                <Logo variant="emblem" tone="dark" size="sm" />
                <Logo
                  variant="wordmark"
                  tone="dark"
                  size="sm"
                  className="hidden sm:inline-block"
                />
              </Link>

              <LocationHeaderPicker
                initialAddresses={initialAddresses}
                isDemoMode={isDemoMode}
              />
            </div>

            {/* Desktop Navigation */}
            <nav
              aria-label="Navigasi utama pelanggan"
              className="hidden md:flex items-center gap-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "bg-forest-900 text-cream-100 shadow-brand-xs"
                        : "text-forest-900/75 hover:bg-cream-200 hover:text-forest-900"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span
                        className={cn(
                          "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                          active
                            ? "bg-olive-600 text-cream-100"
                            : "bg-forest-900 text-cream-100"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons + Profile Chip */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/cart/checkout"
                onClick={handleCartClick}
                aria-label="Keranjang Belanja"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-forest-900 transition-all hover:bg-cream-200 active:scale-95"
              >
                <ShoppingBag className="h-5 w-5" />
                {totalQty > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-olive-600 px-1 text-[10px] font-bold text-cream-100 animate-scale-in">
                    {totalQty}
                  </span>
                )}
              </Link>

              {authInfo.isAuthenticated ? (
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-white py-1 pl-1 pr-3 text-xs font-semibold text-forest-900 shadow-brand-xs transition-all hover:bg-cream-200 active:scale-[0.98]"
                >
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-cream-200">
                    <SafeImage
                      src={authInfo.avatarUrl}
                      alt={authInfo.username ?? "Foto profil"}
                      fill
                      sizes="28px"
                    />
                  </div>
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    @{authInfo.username}
                  </span>
                </Link>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/login">
                      <LogIn className="h-3.5 w-3.5" />
                      Masuk
                    </Link>
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    className="hidden sm:inline-flex"
                    asChild
                  >
                    <Link href="/register">Daftar</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main
          className={cn(
            "flex-1 md:pb-14",
            showStickyCart ? "pb-40" : "pb-24"
          )}
        >
          {children}
        </main>

        {/* Sticky Bottom Cart Summary Bar */}
        {showStickyCart && (
          <div className="fixed bottom-[72px] md:bottom-5 inset-x-0 z-30 px-4 pointer-events-none animate-fade-up">
            <div className="mx-auto max-w-xl pointer-events-auto">
              <Link
                href="/cart/checkout"
                className="flex items-center justify-between gap-3 rounded-2xl bg-forest-900 px-4 py-3.5 text-cream-100 shadow-brand-lg transition-all duration-200 hover:bg-forest-700 hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-olive-600 font-heading text-sm font-extrabold text-cream-100">
                    {totalQty}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-cream-300 truncate">
                      {merchant?.name ?? "Keranjang Belanja"}
                    </p>
                    <p className="font-heading text-sm font-bold text-cream-100">
                      {formatRupiah(subtotal)}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-cream-100 px-3.5 py-2 text-xs font-bold text-forest-900 shrink-0">
                  Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Footer with Distinct Role Login Links */}
        <footer className="hidden md:block border-t border-border/80 bg-cream-200/60">
          <div className="container py-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <Logo variant="full" tone="dark" size="sm" />
              <div className="max-w-xs">
                <p className="text-sm font-medium text-forest-900">
                  {SITE_CONFIG.tagline}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {SITE_CONFIG.campusName}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="text-muted-foreground mr-1">
                Portal Peran:
              </span>
              <Link
                href="/login"
                className="rounded-full bg-white px-3.5 py-1.5 text-forest-900 border border-border hover:bg-cream-300 transition-colors"
              >
                Pelanggan
              </Link>
              <Link
                href="/merchant/login"
                className="rounded-full bg-white px-3.5 py-1.5 text-forest-900 border border-border hover:bg-cream-300 transition-colors"
              >
                Mitra Toko
              </Link>
              <Link
                href="/driver/login"
                className="rounded-full bg-forest-900 px-3.5 py-1.5 text-cream-100 hover:bg-forest-700 transition-colors"
              >
                Driver Mahasiswa
              </Link>
              <Link
                href="/admin/login"
                className="rounded-full bg-cream-300 px-3.5 py-1.5 text-forest-900 hover:bg-cream-200 transition-colors"
              >
                Admin
              </Link>
            </div>
          </div>
        </footer>

        {/* Mobile Bottom Tab Bar (44px+ tap targets) */}
        <nav
          aria-label="Navigasi bawah pelanggan"
          className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-white/95 backdrop-blur-md md:hidden pb-safe"
        >
          <div className="grid grid-cols-4 px-2 pt-1.5 pb-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-all duration-200 active:scale-95",
                    active
                      ? "text-olive-600 font-semibold"
                      : "text-forest-900/60 hover:text-forest-900"
                  )}
                >
                  <span
                    className={cn(
                      "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200",
                      active ? "bg-cream-300 text-forest-900" : "bg-transparent"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.badge > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-olive-600 px-1 text-[9px] font-bold text-cream-100">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="truncate max-w-[76px]">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </CustomerAuthProvider>
  );
}
