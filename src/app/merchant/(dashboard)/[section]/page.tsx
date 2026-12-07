import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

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

export default async function MerchantSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const meta = MERCHANT_SECTIONS[section];
  if (!meta) {
    notFound();
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-heading text-2xl font-bold text-forest-900">
          {meta.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{meta.description}</p>
      </div>

      <EmptyState
        variant="menu"
        title={`${meta.title} siap dihubungkan`}
        description="Struktur layout mitra toko sudah siap. Integrasi database Supabase, autentikasi, dan alur kerja interaktif akan diaktifkan pada fase berikutnya."
        action={
          <Button asChild>
            <Link href="/merchant">Kembali ke Dashboard</Link>
          </Button>
        }
      />
    </div>
  );
}

