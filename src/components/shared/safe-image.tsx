"use client";

import * as React from "react";
import Image, { type ImageProps } from "next/image";
import { MEDIA } from "@/config/media";
import { cn } from "@/lib/utils";

export interface SafeImageProps
  extends Omit<ImageProps, "src" | "alt" | "onError" | "onLoad"> {
  src: string | null | undefined;
  alt: string;
  fallbackSrc?: string;
  arch?: boolean;
  containerClassName?: string;
}

/**
 * Wrapper around next/image with cream-200 loading skeleton,
 * smooth fade-in, optional PADAMARA arch shape, and guaranteed fallback.
 */
export function SafeImage({
  src,
  alt,
  fallbackSrc = MEDIA.placeholders.fallback.src,
  arch = false,
  className,
  containerClassName,
  fill,
  width,
  height,
  sizes,
  priority,
  ...props
}: SafeImageProps) {
  const initialSrc =
    src && src.trim().length > 0 ? src.trim() : fallbackSrc;

  const [currentSrc, setCurrentSrc] = React.useState<string>(initialSrc);
  const [isLoaded, setIsLoaded] = React.useState<boolean>(false);
  const [hasFatalError, setHasFatalError] = React.useState<boolean>(false);

  React.useEffect(() => {
    const next = src && src.trim().length > 0 ? src.trim() : fallbackSrc;
    setCurrentSrc(next);
    setHasFatalError(false);
    setIsLoaded(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setHasFatalError(true);
      setIsLoaded(true);
    }
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-cream-200",
        arch && "rounded-arch",
        fill && "h-full w-full",
        containerClassName
      )}
    >
      {/* Cream-200 skeleton shimmer while loading */}
      {!isLoaded && !hasFatalError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-cream-200"
        />
      )}

      {hasFatalError ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center bg-cream-200 p-4 text-center text-forest-900/50"
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M24 8C16 14 12 22 14 31C16 37 20 40 24 40C28 40 32 37 34 31C36 22 32 14 24 8Z"
              fill="#3F4A1F"
              fillOpacity="0.22"
            />
            <path
              d="M24 14V38M24 23L18 19M24 28L30 24"
              stroke="#1E2E20"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <span className="mt-1.5 text-[11px] font-medium line-clamp-1">
            {alt}
          </span>
        </div>
      ) : (
        <Image
          src={currentSrc}
          alt={alt}
          fill={fill}
          width={fill ? undefined : width}
          height={fill ? undefined : height}
          sizes={
            sizes ??
            (fill
              ? "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              : undefined)
          }
          priority={priority}
          onLoad={() => setIsLoaded(true)}
          onError={handleError}
          className={cn(
            "object-cover transition-opacity duration-200",
            isLoaded ? "opacity-100" : "opacity-0",
            className
          )}
          {...props}
        />
      )}
    </div>
  );
}

