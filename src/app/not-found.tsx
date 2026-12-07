import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-paper-grain flex flex-col items-center justify-center p-6">
      <div className="mb-6">
        <Logo variant="full" tone="dark" size="sm" />
      </div>
      <div className="w-full max-w-md">
        <EmptyState
          variant="search"
          title="Halaman tidak ditemukan"
          description="Tautan yang Anda buka mungkin telah berpindah atau tidak tersedia."
          action={
            <Button asChild>
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}

