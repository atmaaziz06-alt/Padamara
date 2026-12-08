"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useOrdersStore } from "@/stores/orders-store";
import { formatRupiah } from "@/lib/utils";

const MERCHANT_SECTIONS: Record<
  string,
  { title: string; description: string }
> = {
  orders: {
    title: "Pesanan Langsung",
    description:
      "Papan kanban realtime (Baru, Diproses, Siap Diambil) beserta notifikasi suara pesanan masuk akan diaktifkan pada Fase 5.",
  },
  menu: {
    title: "Kelola Menu",
    description:
      "CRUD menu lengkap dengan unggah foto ke Supabase Storage, status persetujuan admin, dan toggle stok akan dibangun pada Fase 3.",
  },
  reports: {
    title: "Riwayat & Laporan",
    description:
      "Filter rentang tanggal, ringkasan pendapatan toko, dan ekspor CSV akan tersedia setelah integrasi data pesanan.",
  },
  reviews: {
    title: "Ulasan Pelanggan",
    description:
      "Pantau penilaian dan masukan pelanggan kampus terhadap kualitas makanan toko Anda.",
  },
  settings: {
    title: "Profil & Jam Buka Toko",
    description:
      "Atur informasi toko, alamat peta kampus, foto sampul, dan jadwal operasional harian.",
  },
};

export default function MerchantSectionPage() {
  const params = useParams<{ section: string }>();
  const section = params.section;
  const meta = MERCHANT_SECTIONS[section];
  const orders = useOrdersStore((state) => state.orders);
  const advanceDemoOrderStatus = useOrdersStore((state) => state.advanceDemoOrderStatus);

  if (!meta) {
    return <p className="text-sm text-muted-foreground">Menu toko tidak ditemukan.</p>;
  }

  const merchantOrders = orders.filter(
    (order) => order.merchantSlug === "toko-kelontong-padamara"
  );

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-heading text-2xl font-bold text-forest-900">{meta.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{meta.description}</p>
      </div>

      {section === "orders" ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-cream-200/70 text-xs text-muted-foreground">
              <tr><th className="px-4 py-3">Pesanan</th><th className="px-4 py-3">Tujuan</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {merchantOrders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-semibold text-forest-900">{order.orderNumber}</td>
                  <td className="px-4 py-3">{order.deliveryLabel}</td>
                  <td className="px-4 py-3 font-semibold">{formatRupiah(order.total)}</td>
                  <td className="px-4 py-3 capitalize">{order.status.replaceAll("_", " ")}</td>
                  <td className="px-4 py-3"><button type="button" onClick={() => advanceDemoOrderStatus(order.id)} className="rounded-lg bg-forest-900 px-3 py-2 text-xs font-semibold text-cream-100">Lanjutkan Status</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-white p-6 text-sm text-muted-foreground">
          Data {meta.title.toLowerCase()} terhubung ke pesanan dan profil demo yang tersimpan di browser.
        </div>
      )}
    </div>
  );
}

