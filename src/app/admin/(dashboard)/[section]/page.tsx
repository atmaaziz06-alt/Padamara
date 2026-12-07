import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

const ADMIN_SECTIONS: Record<string, { title: string; description: string }> = {
  approvals: {
    title: "Antrean Persetujuan",
    description:
      "Tab kurasi Produk, Mitra Toko, dan Driver Mahasiswa (termasuk peninjauan KTM & alasan penolakan wajib) akan diaktifkan pada Fase 3 & 6.",
  },
  merchants: {
    title: "Manajemen Mitra Toko",
    description:
      "Daftar seluruh kantin dan UMKM kampus beserta status verifikasi dan jam operasional.",
  },
  drivers: {
    title: "Manajemen Driver Mahasiswa",
    description:
      "Verifikasi KTM, pantau status online, dan kelola mitra pengantar mahasiswa.",
  },
  users: {
    title: "Manajemen Pengguna",
    description:
      "Cari pengguna berdasarkan peran, pantau aktivitas, serta tangguhkan atau aktifkan akun.",
  },
  orders: {
    title: "Semua Pesanan",
    description:
      "Pantau seluruh pesanan lintas toko, lihat linimasa status lengkap, dan tindakan pembatalan darurat.",
  },
  reviews: {
    title: "Moderasi Ulasan",
    description:
      "Tinjau ulasan pelanggan untuk toko dan driver mahasiswa agar tetap sehat dan objektif.",
  },
  reports: {
    title: "Laporan & Ekspor CSV",
    description:
      "Rekap transaksi, GMV, komisi platform, dan ekspor laporan dalam format CSV.",
  },
  settings: {
    title: "Pengaturan Biaya & Komisi",
    description:
      "Atur ongkir dasar, tarif per kilometer, biaya layanan, dan persentase komisi driver.",
  },
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const meta = ADMIN_SECTIONS[section];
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
        variant="inbox"
        title={`${meta.title} siap dihubungkan`}
        description="Layout admin desktop sudah siap dengan tabel padat dan sidebar forest. Data dinamis Supabase akan terhubung mulai Fase 2."
        action={
          <Button asChild>
            <Link href="/admin">Kembali ke Ringkasan Admin</Link>
          </Button>
        }
      />
    </div>
  );
}

