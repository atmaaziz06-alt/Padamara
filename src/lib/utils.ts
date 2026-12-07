import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format integer IDR amount to Indonesian Rupiah: e.g. 25000 -> "Rp 25.000"
 */
export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.abs(safe));

  return safe < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

/**
 * Format date in Bahasa Indonesia (Asia/Jakarta timezone)
 */
export function formatDateID(
  date: Date | string | number,
  pattern = "d MMM yyyy, HH:mm"
): string {
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";

  // Convert to Asia/Jakarta wall time before date-fns formatting
  const jakartaDate = new Date(
    d.toLocaleString("en-US", { timeZone: "Asia/Jakarta" })
  );
  return format(jakartaDate, pattern, { locale: idLocale });
}

export function formatShortDateID(date: Date | string | number): string {
  return formatDateID(date, "d MMM yyyy");
}

export function formatTimeID(date: Date | string | number): string {
  return formatDateID(date, "HH:mm") + " WIB";
}

/**
 * Calculate Haversine distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function formatDistanceKm(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1).replace(".", ",")} km`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

