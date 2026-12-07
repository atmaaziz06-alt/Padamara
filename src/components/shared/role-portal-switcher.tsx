import * as React from "react";
import Link from "next/link";
import { Bike, ShieldCheck, Store, User } from "lucide-react";
import type { UserRole } from "@/types/database.types";
import { cn } from "@/lib/utils";

const PORTALS: Array<{
  role: UserRole;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { role: "customer", label: "Pelanggan", href: "/login", icon: User },
  { role: "merchant", label: "Mitra Toko", href: "/merchant/login", icon: Store },
  { role: "driver", label: "Driver", href: "/driver/login", icon: Bike },
  { role: "admin", label: "Admin", href: "/admin/login", icon: ShieldCheck },
];

export function RolePortalSwitcher({
  currentRole,
  tone = "light",
  className,
}: {
  currentRole: UserRole;
  tone?: "light" | "dark";
  className?: string;
}) {
  const isDark = tone === "dark";

  return (
    <div className={cn("space-y-2.5", className)}>
      <p
        className={cn(
          "text-center text-xs font-medium",
          isDark ? "text-cream-100/60" : "text-muted-foreground"
        )}
      >
        Masuk ke portal peran lain:
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {PORTALS.map((portal) => {
          const Icon = portal.icon;
          const active = portal.role === currentRole;
          return (
            <Link
              key={portal.role}
              href={portal.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                isDark
                  ? active
                    ? "bg-cream-100 text-forest-900 font-semibold"
                    : "border border-cream-100/15 bg-forest-700/80 text-cream-100/80 hover:bg-forest-700 hover:text-cream-100"
                  : active
                    ? "bg-forest-900 text-cream-100 font-semibold"
                    : "border border-border bg-white text-forest-900/80 hover:bg-cream-200"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {portal.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

