"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bike,
  CheckSquare,
  ClipboardList,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  {
    href: "/admin/approvals",
    label: "Antrean Persetujuan",
    icon: CheckSquare,
    exact: false,
    badge: "3",
  },
  { href: "/admin/merchants", label: "Mitra Toko", icon: Store, exact: false },
  { href: "/admin/drivers", label: "Driver Mahasiswa", icon: Bike, exact: false },
  { href: "/admin/users", label: "Pengguna", icon: Users, exact: false },
  {
    href: "/admin/orders",
    label: "Semua Pesanan",
    icon: ClipboardList,
    exact: false,
  },
  {
    href: "/admin/reviews",
    label: "Moderasi Ulasan",
    icon: MessageSquareWarning,
    exact: false,
  },
  {
    href: "/admin/reports",
    label: "Laporan",
    icon: FileSpreadsheet,
    exact: false,
  },
  {
    href: "/admin/settings",
    label: "Pengaturan",
    icon: Settings,
    exact: false,
  },
] as const;

function AdminSidebarContent({
  pathname,
  adminName,
  onNavigate,
  onLogout,
  loggingOut,
}: {
  pathname: string;
  adminName?: string;
  onNavigate?: () => void;
  onLogout: () => void;
  loggingOut: boolean;
}) {
  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex h-full flex-col bg-forest-900 text-cream-100">
      <div className="flex flex-col gap-2 px-6 py-6 border-b border-cream-100/10">
        <Link href="/admin" onClick={onNavigate} className="inline-block">
          <Logo variant="full" tone="light" size="sm" />
        </Link>
        <div className="flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-cream-100/65 mt-1">
          <ShieldCheck className="h-3.5 w-3.5 text-cream-300" />
          Panel Admin
        </div>
        {adminName && (
          <p className="text-xs text-cream-300 truncate">{adminName}</p>
        )}
      </div>

      <nav
        aria-label="Navigasi admin"
        className="flex-1 space-y-1 px-3 py-4 overflow-y-auto"
      >
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          const badge = "badge" in item ? item.badge : undefined;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-cream-100 text-forest-900 shadow-brand-xs"
                  : "text-cream-100/80 hover:bg-forest-700 hover:text-cream-100"
              )}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge && (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                    active
                      ? "bg-olive-600 text-cream-100"
                      : "bg-cream-300 text-forest-900"
                  )}
                >
                  {badge}
                </span>
              )}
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
          Aplikasi Pelanggan
        </Link>
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-cream-300 hover:bg-forest-700 transition-colors disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          {loggingOut ? "Keluar..." : "Keluar Panel Admin"}
        </button>
      </div>
    </div>
  );
}

export function AdminShell({
  children,
  adminName = "Admin Padamara",
}: {
  children: React.ReactNode;
  adminName?: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, startLogout] = React.useTransition();

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction("/admin/login");
    });
  };

  return (
    <div className="min-h-screen bg-cream-100 text-forest-900 flex">
      {/* Desktop Forest Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-forest-700 sticky top-0 h-screen">
        <AdminSidebarContent
          pathname={pathname}
          adminName={adminName}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      </aside>

      {/* Main Admin Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-white/90 px-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Buka menu navigasi admin"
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
                  <SheetTitle>Menu Admin PADAMARA</SheetTitle>
                </SheetHeader>
                <AdminSidebarContent
                  pathname={pathname}
                  adminName={adminName}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                  loggingOut={loggingOut}
                />
              </SheetContent>
            </Sheet>

            <div>
              <p className="font-heading text-sm sm:text-base font-bold text-forest-900">
                Pusat Operasi PADAMARA
              </p>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Kurasi produk, verifikasi mitra & driver, serta pemantauan pesanan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-2 w-2 rounded-full bg-brand-success" />
              Sistem Aktif
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
