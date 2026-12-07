import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type IllustrationVariant = "orders" | "cart" | "menu" | "search" | "inbox";

function BrandIllustration({
  variant,
  dark = false,
}: {
  variant: IllustrationVariant;
  dark?: boolean;
}) {
  const archFill = dark ? "#2E3B2E" : "#E8E3D9";
  const accentFill = dark ? "#EBE4D3" : "#3F4A1F";
  const inkStroke = dark ? "#EFECE6" : "#1E2E20";

  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      {/* Signature arch backdrop */}
      <path
        d="M22 52C22 33.2223 37.2223 18 56 18C74.7777 18 90 33.2223 90 52V88C90 91.3137 87.3137 94 84 94H28C24.6863 94 22 91.3137 22 88V52Z"
        fill={archFill}
      />
      {/* Botanical spark */}
      <path
        d="M84 22L85.8 27.2L91 29L85.8 30.8L84 36L82.2 30.8L77 29L82.2 27.2L84 22Z"
        fill={accentFill}
        fillOpacity={dark ? "0.7" : "0.65"}
      />
      {variant === "cart" || variant === "orders" ? (
        <>
          <rect
            x="38"
            y="46"
            width="36"
            height="32"
            rx="6"
            stroke={inkStroke}
            strokeWidth="2.5"
          />
          <path
            d="M47 46V41C47 36.0294 51.0294 32 56 32C60.9706 32 65 36.0294 65 41V46"
            stroke={inkStroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M49 60C51 63 54 64 56 64C58 64 61 63 63 60"
            stroke={accentFill}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : variant === "search" ? (
        <>
          <circle
            cx="53"
            cy="55"
            r="14"
            stroke={inkStroke}
            strokeWidth="2.5"
          />
          <path
            d="M63.5 65.5L74 76"
            stroke={inkStroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M48 55C48 52.2386 50.2386 50 53 50"
            stroke={accentFill}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <path
            d="M35 66H77C77 73.732 70.732 80 63 80H49C41.268 80 35 73.732 35 66Z"
            stroke={inkStroke}
            strokeWidth="2.5"
          />
          <path
            d="M44 58C44 52 50 48 56 48C62 48 68 52 68 58"
            stroke={inkStroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M56 38C58 41 58 44 56 46"
            stroke={accentFill}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export interface EmptyStateProps {
  title: string;
  description: string;
  variant?: IllustrationVariant;
  action?: React.ReactNode;
  dark?: boolean;
  className?: string;
}

export function EmptyState({
  title,
  description,
  variant = "orders",
  action,
  dark = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center",
        dark
          ? "border-cream-100/10 bg-forest-700/60 text-cream-100"
          : "border-border/80 bg-white/80 text-forest-900",
        className
      )}
    >
      <BrandIllustration variant={variant} dark={dark} />
      <h3
        className={cn(
          "mt-4 font-heading text-base font-bold",
          dark ? "text-cream-100" : "text-forest-900"
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "mt-1.5 max-w-sm text-sm leading-relaxed",
          dark ? "text-cream-100/70" : "text-muted-foreground"
        )}
      >
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  dark?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Terjadi kendala saat memuat data",
  description = "Periksa koneksi internet Anda lalu coba muat ulang halaman.",
  onRetry,
  dark = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center",
        dark
          ? "border-brand-danger/40 bg-forest-700 text-cream-100"
          : "border-brand-danger/25 bg-white text-forest-900",
        className
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-danger/15 text-brand-danger">
        <RefreshCw className="h-5 w-5" />
      </div>
      <h3 className="mt-3 font-heading text-base font-bold">{title}</h3>
      <p
        className={cn(
          "mt-1 max-w-sm text-sm",
          dark ? "text-cream-100/70" : "text-muted-foreground"
        )}
      >
        {description}
      </p>
      {onRetry && (
        <Button
          type="button"
          variant={dark ? "driver-primary" : "default"}
          size="sm"
          onClick={onRetry}
          className="mt-4"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </Button>
      )}
    </div>
  );
}

