"use client";

import * as React from "react";
import {
  ArrowDownToLine,
  Award,
  BarChart3,
  CheckCircle2,
  Percent,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SITE_CONFIG } from "@/config/site";
import {
  useDriverStore,
  type DriverPayoutRecord,
} from "@/stores/driver-store";
import { cn, formatDateID, formatRupiah } from "@/lib/utils";

const WALLETS: Array<DriverPayoutRecord["ewallet"]> = [
  "DANA",
  "GoPay",
  "OVO",
  "ShopeePay",
];

const WEEKLY_BASELINE = [
  { day: "Sen", amount: 28000 },
  { day: "Sel", amount: 36500 },
  { day: "Rab", amount: 22500 },
  { day: "Kam", amount: 42000 },
  { day: "Jum", amount: 51000 },
  { day: "Sab", amount: 34000 },
] as const;

export default function DriverEarningsPage() {
  const [hydrated, setHydrated] = React.useState(false);
  const [withdrawOpen, setWithdrawOpen] = React.useState(false);
  const [selectedWallet, setSelectedWallet] =
    React.useState<DriverPayoutRecord["ewallet"]>("DANA");
  const [accountNumber, setAccountNumber] = React.useState("081234560011");

  const { completedOrders, payouts, vehicleProfile, withdrawBalanceLocal } =
    useDriverStore();

  React.useEffect(() => {
    setHydrated(true);
    if (vehicleProfile.phone) {
      setAccountNumber(vehicleProfile.phone);
    }
  }, [vehicleProfile.phone]);

  if (!hydrated) {
    return (
      <div className="container py-6 space-y-6">
        <div className="h-44 animate-pulse rounded-3xl bg-cream-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-cream-200" />
      </div>
    );
  }

  const totalGross = completedOrders.reduce((s, o) => s + o.deliveryFee, 0);
  const totalCommission = completedOrders.reduce(
    (s, o) => s + o.commissionAmount,
    0
  );
  const totalNet = completedOrders.reduce((s, o) => s + o.netEarning, 0);
  const bonusEarned = completedOrders.length >= 5 ? 15000 : 0;
  const totalWithdrawn = payouts.reduce((s, p) => s + p.amount, 0);
  const availableBalance = Math.max(0, totalNet + bonusEarned - totalWithdrawn);

  const weeklyChartData = [
    ...WEEKLY_BASELINE,
    { day: "Hari Ini", amount: totalNet + bonusEarned },
  ];
  const maxBarAmount = Math.max(...weeklyChartData.map((d) => d.amount), 10000);

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (accountNumber.trim().length < 9) {
      toast.error("Masukkan nomor E-Wallet yang valid (minimal 9 digit).");
      return;
    }
    const res = withdrawBalanceLocal(
      availableBalance,
      selectedWallet,
      accountNumber.trim()
    );
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
    setWithdrawOpen(false);
  };

  return (
    <div className="container py-6 sm:py-8 space-y-6 animate-fade-up">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-forest-900">
            Dompet & Pendapatan Driver
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Pantau penghasilan pengantaran harian, grafik mingguan, dan pencairan
            instan ke E-Wallet.
          </p>
        </div>

        <Button
          type="button"
          size="lg"
          disabled={availableBalance <= 0}
          onClick={() => setWithdrawOpen(true)}
        >
          <ArrowDownToLine className="h-4 w-4" />
          {availableBalance > 0
            ? `Tarik Saldo (${formatRupiah(availableBalance)})`
            : "Saldo Rp 0"}
        </Button>
      </div>

      {/* 4 Financial KPI Cards (White Theme) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-olive-600/30 bg-white shadow-brand-sm">
          <CardContent className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-olive-600">
              <span>Saldo Siap Ditarik</span>
              <Wallet className="h-4 w-4" />
            </div>
            <p className="font-heading text-2xl font-extrabold text-brand-success">
              {formatRupiah(availableBalance)}
            </p>
            <p className="text-xs text-muted-foreground">
              Bebas biaya admin penarikan
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Upah Bersih Trip</span>
              <TrendingUp className="h-4 w-4 text-olive-600" />
            </div>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {formatRupiah(totalNet)}
            </p>
            <p className="text-xs text-muted-foreground">
              Dari {completedOrders.length} pengantaran selesai
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Bonus Insentif Kampus</span>
              <Award className="h-4 w-4 text-olive-600" />
            </div>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {formatRupiah(bonusEarned)}
            </p>
            <p className="text-xs text-muted-foreground">
              {bonusEarned > 0
                ? "Target 5 misi tercapai!"
                : `${Math.max(0, 5 - completedOrders.length)} misi lagi untuk +Rp 15.000`}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Potongan Komisi ({SITE_CONFIG.defaultFees.commissionPercent}%)</span>
              <Percent className="h-4 w-4 text-olive-600" />
            </div>
            <p className="font-heading text-2xl font-extrabold text-forest-900">
              {formatRupiah(totalCommission)}
            </p>
            <p className="text-xs text-muted-foreground">
              Dari ongkir kotor {formatRupiah(totalGross)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Earnings Chart + Payout History Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 bg-white">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-olive-600" />
              Grafik Pendapatan 7 Hari Terakhir
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2 sm:gap-3 items-end h-48 pt-6 pb-2 px-1">
              {weeklyChartData.map((d) => {
                const heightPct = Math.max(
                  12,
                  Math.round((d.amount / maxBarAmount) * 100)
                );
                const isToday = d.day === "Hari Ini";
                return (
                  <div
                    key={d.day}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <span className="text-[10px] font-bold text-forest-900 whitespace-nowrap">
                      {Math.round(d.amount / 1000)}rb
                    </span>
                    <div className="w-full max-w-[40px] flex-1 flex items-end rounded-xl bg-cream-100 p-1">
                      <div
                        className={cn(
                          "w-full rounded-lg transition-all duration-500",
                          isToday ? "bg-olive-600" : "bg-forest-900/75"
                        )}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={cn(
                        "text-[11px]",
                        isToday
                          ? "font-bold text-olive-600"
                          : "font-medium text-muted-foreground"
                      )}
                    >
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Payout History Card */}
        <Card className="lg:col-span-5 bg-white">
          <CardHeader>
            <CardTitle className="text-base">
              Riwayat Pencairan E-Wallet
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {payouts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-cream-100/70 p-6 text-center text-xs text-muted-foreground">
                Belum ada riwayat penarikan. Klik tombol{" "}
                <strong>Tarik Saldo</strong> untuk mencairkan upah ke DANA,
                GoPay, OVO, atau ShopeePay.
              </div>
            ) : (
              payouts.map((pay) => (
                <div
                  key={pay.id}
                  className="flex items-center justify-between rounded-xl border border-border bg-cream-100/50 px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-forest-900">
                      {pay.ewallet} · {pay.accountNumber}
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                      {formatDateID(pay.createdAt)}
                    </p>
                  </div>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    {formatRupiah(pay.amount)}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Per-Order Earnings Table */}
      <Card className="bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base">
            Rincian Pendapatan per Kode Pesanan ({completedOrders.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode Pesanan</TableHead>
                <TableHead>Rute Pengantaran</TableHead>
                <TableHead className="hidden sm:table-cell">Waktu</TableHead>
                <TableHead className="hidden md:table-cell">Ongkir</TableHead>
                <TableHead className="hidden md:table-cell">Komisi</TableHead>
                <TableHead className="text-right">Upah Bersih</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {completedOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-bold">
                    {order.orderNumber}
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-forest-900">
                      {order.merchantName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Tujuan: {order.deliveryLabel}
                    </p>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                    {formatDateID(order.completedAt ?? order.createdAt)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs">
                    {formatRupiah(order.deliveryFee)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-brand-danger">
                    -{formatRupiah(order.commissionAmount)}
                  </TableCell>
                  <TableCell className="text-right font-heading font-bold text-brand-success">
                    +{formatRupiah(order.netEarning)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Withdraw Dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tarik Saldo ke E-Wallet</DialogTitle>
            <DialogDescription>
              Cairkan saldo upah driver sebesar{" "}
              <strong className="text-forest-900">
                {formatRupiah(availableBalance)}
              </strong>{" "}
              ke dompet digital Anda tanpa potongan biaya admin.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleWithdraw} className="space-y-4">
            <div className="space-y-2">
              <Label>Pilih Tujuan E-Wallet</Label>
              <div className="grid grid-cols-2 gap-2">
                {WALLETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSelectedWallet(w)}
                    className={cn(
                      "rounded-xl border px-3 py-2.5 text-xs font-bold transition-all",
                      selectedWallet === w
                        ? "border-forest-900 bg-forest-900 text-cream-100"
                        : "border-border bg-white text-forest-900 hover:bg-cream-200"
                    )}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wd-number">Nomor HP {selectedWallet}</Label>
              <Input
                id="wd-number"
                type="tel"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="0812xxxxxxxx"
                required
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setWithdrawOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" variant="success">
                Cairkan {formatRupiah(availableBalance)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
