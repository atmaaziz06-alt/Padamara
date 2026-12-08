"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { BUILTIN_DEMO_ACCOUNTS } from "@/lib/demo-auth";
import { DEMO_CATALOG_MERCHANTS } from "@/lib/catalog-data";
import { DEMO_STORAGE_KEYS, type MerchantProfileDTO } from "@/lib/merchant-demo-data";
import { useOrdersStore } from "@/stores/orders-store";
import { useDriverStore } from "@/stores/driver-store";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

const DEMO_REVIEWS = [
  { name: "Nadia Kusuma", target: "Toko Kelontong Padamara", score: 5, text: "Pesanan cepat, barang lengkap, dan pengantarnya ramah." },
  { name: "Bima Pratama", target: "Dimas Saputra", score: 5, text: "Pengantaran tepat waktu dan pesanan tetap rapi." },
  { name: "Rizky Ramadhan", target: "Minimart Asrama", score: 4, text: "Stok lengkap, perlu sedikit lebih cepat saat jam sibuk." },
];

function StatusBadge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "success" | "warning" | "neutral" }) {
  const styles = {
    success: "bg-brand-success/10 text-brand-success border-brand-success/20",
    warning: "bg-brand-warning/10 text-[#7A5614] border-brand-warning/20",
    neutral: "bg-cream-200 text-forest-900 border-border",
  };
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[tone]}`}>{children}</span>;
}

function TableShell({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="border-b border-border bg-cream-200/70 text-xs text-muted-foreground">
          <tr>{headers.map((header) => <th key={header} className="px-4 py-3 font-semibold">{header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

const ADMIN_SECTIONS: Record<string, { title: string; description: string }> = {
  merchants: { title: "Manajemen Mitra Toko", description: "Daftar kantin dan UMKM kampus beserta status verifikasi dan jam operasional." },
  drivers: { title: "Manajemen Driver Mahasiswa", description: "Status online, verifikasi KTM, dan aktivitas mitra pengantar." },
  users: { title: "Manajemen Pengguna", description: "Data akun pelanggan, toko, driver, dan admin." },
  orders: { title: "Semua Pesanan", description: "Pesanan lintas toko, status langsung, dan aktivitas driver." },
  reviews: { title: "Moderasi Ulasan", description: "Tinjau ulasan pelanggan untuk toko dan driver mahasiswa." },
  reports: { title: "Laporan & Ekspor CSV", description: "Rekap transaksi dan komisi dari data demo lintas peran." },
  settings: { title: "Pengaturan Biaya & Komisi", description: "Konfigurasi ongkir, biaya layanan, dan komisi platform." },
};

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Menunggu Pembayaran",
  paid: "Sudah Dibayar",
  accepted: "Diterima Toko",
  preparing: "Sedang Diproses",
  ready: "Siap Diambil",
  driver_assigned: "Driver Ditugaskan",
  picked_up: "Dalam Pengiriman",
  delivered: "Terkirim",
  cancelled: "Dibatalkan",
};

export default function AdminSectionPage() {
  const params = useParams<{ section: string }>();
  const section = params.section;
  const meta = ADMIN_SECTIONS[section];
  const orders = useOrdersStore((state) => state.orders);
  const isDriverOnline = useDriverStore((state) => state.isOnline);
  const activeDriverOrder = useDriverStore((state) => state.activeOrder);
  const completedOrders = useDriverStore((state) => state.completedOrders);
  const [merchantProfile, setMerchantProfile] = React.useState<MerchantProfileDTO | null>(null);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEYS.profile);
      if (saved) setMerchantProfile(JSON.parse(saved) as MerchantProfileDTO);
    } catch {
      // Ignore invalid demo storage.
    }
  }, []);

  if (!meta) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center">
        <p className="font-semibold text-forest-900">Menu admin tidak ditemukan</p>
      </div>
    );
  }

  const merchants = DEMO_CATALOG_MERCHANTS.map((merchant) =>
    merchant.slug === "toko-kelontong-padamara" && merchantProfile
      ? {
          ...merchant,
          name: merchantProfile.name,
          category: merchantProfile.category,
          address: merchantProfile.address,
          description: merchantProfile.description,
          cover_url: merchantProfile.cover_url ?? merchant.cover_url,
          logo_url: merchantProfile.logo_url ?? merchant.logo_url,
          is_open: merchantProfile.is_open,
        }
      : merchant
  );

  const gmv = orders.reduce((total, order) => total + (order.status !== "cancelled" ? order.total : 0), 0);
  const delivered = orders.filter((order) => order.status === "delivered").length;
  const active = orders.filter((order) => order.status !== "delivered" && order.status !== "cancelled").length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-heading text-2xl font-bold text-forest-900">{meta.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
      </div>

      {section === "merchants" && (
        <TableShell headers={["Mitra Toko", "Kategori", "Alamat", "Status", "Rating"]}>
          {merchants.map((merchant) => (
            <tr key={merchant.id}>
              <td className="px-4 py-3 font-semibold text-forest-900">{merchant.name}</td>
              <td className="px-4 py-3 text-muted-foreground">{merchant.category}</td>
              <td className="px-4 py-3">{merchant.address}</td>
              <td className="px-4 py-3"><StatusBadge tone={merchant.is_open ? "success" : "warning"}>{merchant.is_open ? "Terverifikasi · Buka" : "Terverifikasi · Tutup"}</StatusBadge></td>
              <td className="px-4 py-3 font-semibold">{merchant.rating_avg.toFixed(1)} ({merchant.rating_count})</td>
            </tr>
          ))}
        </TableShell>
      )}

      {section === "drivers" && (
        <TableShell headers={["Driver", "NIM", "Universitas", "Status", "Pesanan Aktif"]}>
          {BUILTIN_DEMO_ACCOUNTS.filter((account) => account.role === "driver").map((driver) => {
            const isDimas = driver.fullName === "Dimas Saputra";
            const verified = driver.isVerified;
            return (
              <tr key={driver.userId}>
                <td className="px-4 py-3 font-semibold text-forest-900">{driver.fullName}</td>
                <td className="px-4 py-3">{driver.studentId}</td>
                <td className="px-4 py-3">{driver.university}</td>
                <td className="px-4 py-3"><StatusBadge tone={verified ? "success" : "warning"}>{verified ? (isDimas && isDriverOnline ? "Terverifikasi · Online" : "Terverifikasi · Offline") : "Menunggu Verifikasi"}</StatusBadge></td>
                <td className="px-4 py-3">{isDimas ? activeDriverOrder?.orderNumber ?? "Tidak ada pesanan aktif" : "Tidak ada pesanan aktif"}</td>
              </tr>
            );
          })}
        </TableShell>
      )}

      {section === "users" && (
        <TableShell headers={["Nama", "Email", "Peran", "Status Akun"]}>
          {BUILTIN_DEMO_ACCOUNTS.map((account) => (
            <tr key={account.userId}>
              <td className="px-4 py-3 font-semibold text-forest-900">{account.fullName}</td>
              <td className="px-4 py-3">{account.email}</td>
              <td className="px-4 py-3 capitalize">{account.role}</td>
              <td className="px-4 py-3"><StatusBadge tone={account.role === "driver" && !account.isVerified ? "warning" : "success"}>{account.role === "driver" && !account.isVerified ? "Perlu Review" : "Aktif"}</StatusBadge></td>
            </tr>
          ))}
        </TableShell>
      )}

      {section === "orders" && (
        <TableShell headers={["Kode Pesanan", "Pelanggan", "Toko", "Driver", "Total", "Status"]}>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-3 font-semibold text-forest-900">{order.orderNumber}</td>
              <td className="px-4 py-3">{order.deliveryLabel}</td>
              <td className="px-4 py-3">{order.merchantName}</td>
              <td className="px-4 py-3">{order.driverName ?? "Belum Ditugaskan"}</td>
              <td className="px-4 py-3 font-semibold">{formatRupiah(order.total)}</td>
              <td className="px-4 py-3"><StatusBadge tone={order.status === "delivered" ? "success" : order.status === "cancelled" ? "warning" : "neutral"}>{STATUS_LABEL[order.status] ?? order.status}</StatusBadge></td>
            </tr>
          ))}
        </TableShell>
      )}

      {section === "reviews" && (
        <TableShell headers={["Pelanggan", "Ditujukan Untuk", "Rating", "Ulasan"]}>
          {DEMO_REVIEWS.map((review) => (
            <tr key={`${review.name}-${review.target}`}>
              <td className="px-4 py-3 font-semibold text-forest-900">{review.name}</td>
              <td className="px-4 py-3">{review.target}</td>
              <td className="px-4 py-3">{review.score}.0 / 5.0</td>
              <td className="px-4 py-3 max-w-md">{review.text}</td>
            </tr>
          ))}
        </TableShell>
      )}

      {section === "reports" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[["GMV Demo", formatRupiah(gmv)], ["Pesanan Selesai", String(delivered)], ["Pesanan Aktif", String(active)], ["Pesanan Selesai Driver", String(completedOrders.length)]].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-white p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-xl font-bold text-forest-900">{value}</p></div>
          ))}
        </div>
      )}

      {section === "settings" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Ongkir Dasar", formatRupiah(SITE_CONFIG.defaultFees.baseDeliveryFee)],
            ["Tarif Per Kilometer", formatRupiah(SITE_CONFIG.defaultFees.perKmFee)],
            ["Biaya Admin", formatRupiah(SITE_CONFIG.defaultFees.serviceFee)],
            ["Komisi Platform", `${SITE_CONFIG.defaultFees.commissionPercent}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-border bg-white p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-xl font-bold text-forest-900">{value}</p></div>
          ))}
        </div>
      )}
    </div>
  );
}

