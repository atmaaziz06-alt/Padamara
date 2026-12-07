import * as React from "react";
import { MEDIA } from "@/config/media";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "full" | "emblem" | "wordmark";
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

/**
 * Exact dimensions preserving original cropped asset aspect ratios:
 * - full: 759 x 507 (~1.497:1)
 * - emblem: 325 x 396 (~0.821:1)
 * - wordmark: 759 x 85 (~8.929:1)
 */
const SIZE_MAP: Record<
  NonNullable<LogoProps["variant"]>,
  Record<NonNullable<LogoProps["size"]>, { width: number; height: number }>
> = {
  full: {
    sm: { width: 78, height: 52 },
    md: { width: 114, height: 76 },
    lg: { width: 162, height: 108 },
  },
  emblem: {
    sm: { width: 26, height: 32 },
    md: { width: 38, height: 46 },
    lg: { width: 58, height: 70 },
  },
  wordmark: {
    sm: { width: 108, height: 12 },
    md: { width: 142, height: 16 },
    lg: { width: 196, height: 22 },
  },
};

/**
 * Faithful SVG emblem used when `animated` is enabled (loading screen),
 * allowing the upper-right starburst spark to pulse independently.
 */
function AnimatedEmblemSvg({
  fill,
  width,
  height,
  className,
}: {
  fill: string;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo PADAMARA"
      className={cn("shrink-0 select-none", className)}
    >
      {/* Flame / leaf stylized P body */}
      <path
        d="M42.5 8C42.5 8 55 18 53 33C51.4 45.2 38 50.8 33.5 62.5C29.5 73 30 84 30 84C30 84 20 71 21.5 55C23 39 39 31.5 42 20.5C43.2 16 42.5 8 42.5 8Z"
        fill={fill}
      />
      <path
        d="M24 108C24 108 24.5 84 30 74.5C35.5 65 48 63 55.5 56C55.5 56 54.5 67 45 72.5C37 77.2 32.5 83.5 31.5 96.5C30.8 103.5 24 108 24 108Z"
        fill={fill}
      />
      <path
        d="M35.5 87C35.5 87 43 87.5 52 87C64.5 86.2 74.5 76.5 74.5 64C74.5 58 72.2 53.5 72.2 53.5L63.5 61.5C64.2 64.5 63 72.5 53.5 74.5C45.5 76.2 39.5 75.8 39.5 75.8C36.8 79.5 35.5 87 35.5 87Z"
        fill={fill}
      />
      {/* Starburst spark at upper right of the P bowl (gentle pulse animation) */}
      <g className="origin-[73px_42px] animate-spark-pulse">
        <path
          d="M73 19L75.5 34.5L70.5 34.5L73 19Z"
          fill={fill}
        />
        <path
          d="M89.5 25.5L79.5 37L76.5 34L89.5 25.5Z"
          fill={fill}
        />
        <path
          d="M95 42L80.5 44.3L80.5 39.7L95 42Z"
          fill={fill}
        />
        <path
          d="M88.5 58L76.5 49.5L79.5 46.5L88.5 58Z"
          fill={fill}
        />
        <path
          d="M57.5 57.5L66.5 46.5L69.5 49.5L57.5 57.5Z"
          fill={fill}
        />
        <path
          d="M52 42L65.5 39.7L65.5 44.3L52 42Z"
          fill={fill}
        />
        <path
          d="M58 26.5L69.5 34.5L66.5 37.5L58 26.5Z"
          fill={fill}
        />
      </g>
    </svg>
  );
}

/**
 * Reusable PADAMARA brand logo.
 *
 * Rules:
 * - tone="dark": solid black (#000000) on light cream/white backgrounds
 * - tone="light": exact cream (#EFECE6) on dark forest green backgrounds
 * - Never stretched, no shadows, no extra recoloring.
 */
export function Logo({
  variant = "full",
  tone = "dark",
  size = "md",
  animated = false,
  className,
}: LogoProps) {
  const dims = SIZE_MAP[variant][size];
  const color = tone === "dark" ? "#000000" : "#EFECE6";

  if (animated && variant === "emblem") {
    return (
      <AnimatedEmblemSvg
        fill={color}
        width={dims.width}
        height={dims.height}
        className={className}
      />
    );
  }

  const assetSrc =
    variant === "full"
      ? MEDIA.brand.logoFull.src
      : variant === "emblem"
        ? MEDIA.brand.emblem.src
        : MEDIA.brand.wordmark.src;

  const maskStyle: React.CSSProperties = {
    width: `${dims.width}px`,
    height: `${dims.height}px`,
    backgroundColor: color,
    WebkitMaskImage: `url("${assetSrc}")`,
    maskImage: `url("${assetSrc}")`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
  };

  return (
    <span
      role="img"
      aria-label="PADAMARA"
      style={maskStyle}
      className={cn(
        "inline-block shrink-0 select-none align-middle",
        animated && "animate-spark-pulse",
        className
      )}
    />
  );
}

