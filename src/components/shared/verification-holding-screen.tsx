"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Clock,
  LogOut,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface VerificationHoldingScreenProps {
  role: "merchant" | "driver";
  title: string;
  subtitle: string;
  rejectionReason?: string | null;
}

export function VerificationHoldingScreen({
  role,
  title,
  subtitle,
  rejectionReason,
}: VerificationHoldingScreenProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);
  const [loggingOut, startLogout] = React.useTransition();

  const isDark = false;
  const isRejected = Boolean(rejectionReason && rejectionReason.trim().length > 0);

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 600);
  };

  const handleLogout = () => {
    startLogout(async () => {
      await logoutAction(role === "merchant" ? "/merchant/login" : "/driver/login");
    });
  };

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col items-center justify-center px-4 py-10",
        isDark
          ? "driver-shell bg-forest-900 text-cream-100"
          : "bg-paper-grain text-forest-900"
      )}
    >
      <div className="mb-8">
        <Logo variant="full" tone={isDark ? "light" : "dark"} size="md" />
      </div>

      <div
        className={cn(
          "w-full max-w-md rounded-3xl border p-6 sm:p-8 text-center space-y-5 shadow-brand-lg",
          isDark
            ? "border-cream-100/15 bg-forest-700 text-cream-100"
            : "border-border bg-white text-forest-900"
        )}
      >
        <div
          className={cn(
            "mx-auto flex h-16 w-16 items-center justify-center rounded-arch",
            isRejected
              ? "bg-brand-danger/15 text-brand-danger"
              : isDark
                ? "bg-cream-100/10 text-cream-300"
                : "bg-cream-300 text-olive-600"
          )}
        >
          {isRejected ? (
            <AlertTriangle className="h-7 w-7" />
          ) : (
            <Clock className="h-7 w-7" />
          )}
        </div>

        <div className="space-y-2">
          <div className="flex justify-center">
            <Badge
              variant={isRejected ? "danger" : "warning"}
              className={cn(isDark && !isRejected && "bg-cream-300 text-forest-900 border-0")}
            >
              {isRejected ? "Perlu Perbaikan" : "Menunggu Verifikasi Admin"}
            </Badge>
          </div>
          <h1 className="font-heading text-xl font-extrabold">
            {isRejected ? "Pengajuan Belum Disetujui" : "Menunggu Verifikasi Admin"}
          </h1>
          <p
            className={cn(
              "text-sm font-semibold",
              isDark ? "text-cream-300" : "text-olive-600"
            )}
          >
            {title}
          </p>
          <p
            className={cn(
              "text-sm leading-relaxed",
              isDark ? "text-cream-100/75" : "text-muted-foreground"
            )}
          >
            {subtitle}
          </p>
        </div>

        {isRejected && rejectionReason && (
          <div
            role="alert"
            className={cn(
              "rounded-2xl border p-4 text-left text-xs space-y-1",
              isDark
                ? "border-brand-danger/50 bg-brand-danger/20 text-cream-100"
                : "border-brand-danger/25 bg-brand-danger/10 text-brand-danger"
            )}
          >
            <p className="font-bold">Catatan Admin:</p>
            <p className="leading-relaxed">{rejectionReason}</p>
          </div>
        )}

        <div
          className={cn(
            "rounded-2xl p-3.5 text-xs flex items-start gap-2.5 text-left",
            isDark
              ? "bg-forest-900/60 text-cream-100/75"
              : "bg-cream-200/80 text-muted-foreground"
          )}
        >
          <ShieldCheck
            className={cn(
              "h-4 w-4 shrink-0 mt-0.5",
              isDark ? "text-cream-300" : "text-olive-600"
            )}
          />
          <span>
            {role === "merchant"
              ? "Penambahan menu dan penerimaan pesanan akan terbuka otomatis segera setelah toko Anda diverifikasi."
              : "Status Online dan daftar pesanan siap antar akan aktif otomatis setelah KTM Anda diverifikasi admin."}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <Button
            type="button"
            variant={isDark ? "driver-primary" : "default"}
            className="flex-1"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            Cek Status Lagi
          </Button>
          <Button
            type="button"
            variant={isDark ? "driver-ghost" : "outline"}
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </div>
    </div>
  );
}

