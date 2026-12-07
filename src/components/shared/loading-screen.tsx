import * as React from "react";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

export interface LoadingScreenProps {
  label?: string;
  tone?: "light" | "dark";
  fullScreen?: boolean;
  className?: string;
}

/**
 * Branded loading indicator with subtle fade/pulse animation of the PADAMARA spark.
 */
export function LoadingScreen({
  label = "Memuat PADAMARA...",
  tone = "light",
  fullScreen = true,
  className,
}: LoadingScreenProps) {
  const isDarkSurface = tone === "dark";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 px-6",
        fullScreen ? "min-h-[70vh] w-full" : "py-16",
        isDarkSurface
          ? "bg-forest-900 text-cream-100"
          : "bg-cream-100 text-forest-900",
        className
      )}
    >
      <Logo
        variant="emblem"
        tone={isDarkSurface ? "light" : "dark"}
        size="lg"
        animated
      />
      <p
        className={cn(
          "text-sm font-medium tracking-wide",
          isDarkSurface ? "text-cream-100/75" : "text-muted-foreground"
        )}
      >
        {label}
      </p>
    </div>
  );
}

