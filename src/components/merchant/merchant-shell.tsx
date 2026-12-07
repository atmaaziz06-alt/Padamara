"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessageSquareText,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const MERCHANT_NAV = [
  { href: "/merchant", label: "Dashboard", icon: LayoutDashboard, exact: true },
  {
    href: "/merchant/orders",
    label: "Pesanan Langsung",
    icon: ClipboardList,
    exact: false,
  },
  {
    href: "/merchant/menu",
    label: "Kelola Menu",
    icon: UtensilsCrossed,
    exact: false,
  },
  {
    href: "/merchant/reports",
    label: "Riwayat & Laporan",
    icon: BarChart3,
    exact: false,
  },
  {
    href: "/merchant/reviews",
    label: "Ulasan Pelanggan",
    icon: MessageSquareText,
    exact: false,
  },
  {
    href: "/merchant/settings",
    label: "Profil & Jam Buka",
    icon: Store,
    exact: false,
  },
] as const;

function MerchantSidebarContent({
  pathname,
  ownerName,
  onNavigate,
  onLogout,
  loggingOut,
}: {
  pathname: string;
  ownerName?: string;
  onNavigate?: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col bg-forest-900 text-cream-100">
      <div className="flex flex-col gap-2 px-6 py-6 border-b border-cream-100/10">
        <Link href="/merchant" onClick={onNavigate} className="inline-block">
          <Logo variant="full" tone="light" size="sm" />
        </Link>
        <p className="text-xs font-medium tracking-wider uppercase text-cream-100/60 mt-1">
          Portal Mitra Toko
        </p>
        {ownerName && (
          <p className="text-xs text-cream-300 truncate">{ownerName}</p>
        )}
      </div>

      <nav
        aria-label="Navigasi mitra toko"
        className="flex-1 space-y-1 px-3 py-4 overflow-y-auto"
      >
        {MERCHANT_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-cream-100 text-forest-900 shadow-brand-xs"
                  : "text-cream-100/80 hover:bg-forest-700 hover:text-cream-100"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cream-100/10 p-4 space-y-1.5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-cream-100/75 hover:bg-forest-700 hover:text-cream-100 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Beranda Pelanggan
        </Link>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-cream-300 hover:bg-forest-700 transition-colors disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? "Keluar..." : "Keluar Akun Toko"}
        </button>
      </div>
    </div>
  );
}

export function MerchantShell({
  children,
  storeName = "Toko Kelontong Padamara",
  isStoreOpen = true,
  ownerName,
}: {
  children: React.ReactNode;
  storeName?: string;
  isStoreOpen?: boolean;
  ownerName?: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, startLogout] = React.useTransition();

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction("/merchant/login");
    });
  };

  return (
    <div className="min-h-screen bg-cream-100 text-forest-900 flex">
      {/* Desktop Forest Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-forest-700 sticky top-0 h-screen">
        <MerchantSidebarContent
          pathname={pathname}
          ownerName={ownerName}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Buka menu navigasi toko"
                >
                  <MenuIcon className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                hideClose
                className="p-0 border-r-0 bg-forest-900 w-72"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Menu Mitra Toko PADAMARA</SheetTitle>
                </SheetHeader>
                <MerchantSidebarContent
                  pathname={pathname}
                  ownerName={ownerName}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                  loggingOut={loggingOut}
                />
              </SheetContent>
            </Sheet>

            <div>
              <p className="font-heading text-sm sm:text-base font-bold text-forest-900">
                {storeName}
              </p>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Kelola pesanan masuk, menu, dan performa toko Anda
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant={isStoreOpen ? "success" : "secondary"}>
              {isStoreOpen ? "Toko Buka" : "Toko Tutup"}
            </Badge>
            <Link
              href="/merchant/login"
              className="hidden sm:inline-flex text-xs font-medium text-muted-foreground hover:text-forest-900"
            >
              Login Toko
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
