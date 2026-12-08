"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bike,
  Home,
  LogOut,
  PackageCheck,
  User,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/shared/logo";
import { SafeImage } from "@/components/shared/safe-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MEDIA } from "@/config/media";
import { SITE_CONFIG } from "@/config/site";
import { useDriverStore } from "@/stores/driver-store";
import { cn, formatRupiah } from "@/lib/utils";

export function DriverShell({
  children,
  driverName = "Driver Mahasiswa",
  driverAvatar,
}: {
  children: React.ReactNode;
  driverName?: string;
  driverAvatar?: string | null;
}) {
  const pathname = usePathname();
  const [loggingOut, startLogout] = React.useTransition();
  const [hydrated, setHydrated] = React.useState(false);

  const {
    isOnline,
    activeOrder,
    availableOrders,
    completedOrders,
    payouts,
  } = useDriverStore();

  React.useEffect(() => {
    setHydrated(true);
  }, []);

  const orderBadgeCount = hydrated
    ? activeOrder
      ? 1
      : isOnline
        ? availableOrders.length
        : 0
    : 0;

  const availableBalance = React.useMemo(() => {
    if (!hydrated) return 0;
    const earned = completedOrders.reduce((s, o) => s + o.netEarning, 0);
    const withdrawn = payouts.reduce((s, p) => s + p.amount, 0);
    return Math.max(0, earned - withdrawn);
  }, [hydrated, completedOrders, payouts]);

  const navItems = [
    { href: "/driver", label: "Beranda", shortLabel: "Beranda", icon: Home, exact: true, badge: 0 },
    {
      href: "/driver/orders",
      label: "Misi & Pesanan",
      shortLabel: "Pesanan",
      icon: PackageCheck,
      exact: false,
      badge: orderBadgeCount,
    },
    {
      href: "/driver/earnings",
      label: "Dompet & Pendapatan",
      shortLabel: "Pendapatan",
      icon: Wallet,
      exact: false,
      badge: 0,
    },
    {
      href: "/driver/profile",
      label: "Profil Driver",
      shortLabel: "Profil",
      icon: User,
      exact: false,
      badge: 0,
    },
  ] as const;

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-paper-grain text-forest-900 flex flex-col">
      {/* Clean White Sticky Top Header (Matching Customer Polish) */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur-md shadow-brand-xs">
        <div className="container flex h-16 items-center justify-between gap-2 lg:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link
              href="/driver"
              aria-label="Beranda Driver PADAMARA"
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

            <Badge
              variant="secondary"
              className="hidden md:inline-flex gap-1 px-2.5 py-1 text-[11px] shrink-0 whitespace-nowrap"
            >
              <Bike className="h-3.5 w-3.5 text-olive-600" />
              Driver Kampus
            </Badge>

            {hydrated && (
              <span
                className={cn(
                  "hidden xl:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap",
                  isOnline
                    ? "border-brand-success/30 bg-brand-success/10 text-brand-success"
                    : "border-border bg-cream-200 text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    isOnline ? "bg-brand-success animate-pulse" : "bg-neutral-400"
                  )}
                />
                {isOnline ? "Online" : "Offline"}
              </span>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama driver mahasiswa"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium transition-all duration-200 xl:px-3.5",
                    active
                      ? "bg-forest-900 text-cream-100 shadow-brand-xs"
                      : "text-forest-900/75 hover:bg-cream-200 hover:text-forest-900"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="xl:hidden">{item.shortLabel}</span>
                  <span className="hidden xl:inline">{item.label}</span>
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

          {/* Right Wallet Pill + Profile Chip + Logout */}
          <div className="flex items-center gap-2 shrink-0">
            {hydrated && (
              <Link
                href="/driver/earnings"
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-olive-600/25 bg-cream-300/65 px-3 py-1.5 text-xs font-bold text-forest-900 transition-colors hover:bg-cream-300"
              >
                <Wallet className="h-3.5 w-3.5 text-olive-600" />
                {formatRupiah(availableBalance)}
              </Link>
            )}

            <Link
              href="/driver/profile"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white py-1 pl-1 pr-3 text-xs font-semibold text-forest-900 shadow-brand-xs transition-colors hover:bg-cream-100"
            >
              <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-cream-200">
                <SafeImage
                  src={driverAvatar || MEDIA.drivers.driver1.src}
                  alt={driverName}
                  fill
                  sizes="28px"
                />
              </div>
              <span className="hidden sm:inline max-w-[115px] truncate">
                {driverName}
              </span>
            </Link>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loggingOut}
              onClick={() =>
                startLogout(async () => {
                  await logoutAction("/driver/login");
                })
              }
              className="hidden sm:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{loggingOut ? "..." : "Keluar"}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Full Responsive Container Main Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Clean Light Footer on Desktop */}
      <footer className="hidden lg:block border-t border-border/80 bg-white">
        <div className="container py-6 flex items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <Logo variant="full" tone="dark" size="sm" />
            <span>
              Portal Mitra Driver Mahasiswa · {SITE_CONFIG.campusName}
            </span>
          </div>
          <div className="flex items-center gap-2 font-medium">
            <Link
              href="/"
              className="rounded-full border border-border bg-cream-100 px-3.5 py-1.5 text-forest-900 hover:bg-cream-200 transition-colors"
            >
              Buka Mode Pelanggan
            </Link>
            <Link
              href="/merchant/login"
              className="rounded-full border border-border bg-white px-3.5 py-1.5 text-forest-900 hover:bg-cream-200 transition-colors"
            >
              Mitra Toko
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile & Tablet Bottom Tab Bar */}
      <nav
        aria-label="Navigasi bawah driver mahasiswa"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-border bg-white/95 backdrop-blur-md lg:hidden pb-safe"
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
                  "flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition-all active:scale-95",
                  active
                    ? "text-olive-600 font-semibold"
                    : "text-forest-900/60 hover:text-forest-900"
                )}
              >
                <span
                  className={cn(
                    "relative flex h-7 w-11 items-center justify-center rounded-full transition-colors",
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
                <span className="truncate max-w-[76px]">
                  {item.label.split(" ")[0]}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
