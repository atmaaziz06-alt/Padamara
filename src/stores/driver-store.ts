"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MEDIA } from "@/config/media";
import { SITE_CONFIG } from "@/config/site";
import { useOrdersStore } from "@/stores/orders-store";

export interface DriverOrderItem {
  name: string;
  qty: number;
}

export interface DriverOrderDTO {
  id: string;
  orderNumber: string;
  merchantName: string;
  merchantCoverUrl?: string;
  merchantAddress: string;
  merchantLat: number;
  merchantLng: number;
  customerName: string;
  customerPhone: string;
  deliveryLabel: string;
  deliveryAddress: string;
  deliveryNotes?: string | null;
  deliveryLat: number;
  deliveryLng: number;
  distanceKm: number;
  deliveryFee: number;
  netEarning: number;
  commissionAmount: number;
  status: "ready" | "driver_assigned" | "picked_up" | "delivered";
  items: DriverOrderItem[];
  createdAt: string;
  completedAt?: string;
}

export interface DriverPayoutRecord {
  id: string;
  amount: number;
  ewallet: "DANA" | "OVO" | "GoPay" | "ShopeePay";
  accountNumber: string;
  createdAt: string;
}

export interface DriverVehicleProfile {
  phone: string;
  vehicleName: string;
  plateNumber: string;
}

const SAMPLE_READY_POOL: DriverOrderDTO[] = [
  {
    id: "drv-ord-101",
    orderNumber: "PDM-7A2K91B4",
    merchantName: "Toko Kelontong Padamara",
    merchantCoverUrl: MEDIA.merchants.kelontongPadamara.cover.src,
    merchantAddress: "Jl. Kampus Pusat Blok A No. 2 (Gerbang Utama)",
    merchantLat: -6.3602,
    merchantLng: 106.827,
    customerName: "Nadia Kusuma",
    customerPhone: "6281234560001",
    deliveryLabel: "Kos Putri Melati",
    deliveryAddress: "Jl. Kampus Utama Gang 3 No. 12, Kukusan",
    deliveryNotes: "Gerbang hijau sebelah fotokopi",
    deliveryLat: -6.3621,
    deliveryLng: 106.8245,
    distanceKm: 0.7,
    deliveryFee: 7000,
    netEarning: 6650,
    commissionAmount: 350,
    status: "ready",
    items: [
      { name: "Beras Pulen Premium 5 kg", qty: 1 },
      { name: "Minyak Goreng Pouch 1 Liter", qty: 1 },
      { name: "Telur Ayam Negeri Segar 1 kg", qty: 1 },
    ],
    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
  },
  {
    id: "drv-ord-102",
    orderNumber: "PDM-5C8M14E9",
    merchantName: "Kios Harian Kampus",
    merchantCoverUrl: MEDIA.merchants.kiosHarianKampus.cover.src,
    merchantAddress: "Gerbang Barat Kampus No. 7",
    merchantLat: -6.3635,
    merchantLng: 106.823,
    customerName: "Bima Pratama",
    customerPhone: "6281234560002",
    deliveryLabel: "Gedung Fakultas Teknik",
    deliveryAddress: "Lobi Utama Fakultas Teknik Lt. 1",
    deliveryNotes: "Kabari via WA kalau sudah di parkiran",
    deliveryLat: -6.3612,
    deliveryLng: 106.8268,
    distanceKm: 0.6,
    deliveryFee: 6000,
    netEarning: 5700,
    commissionAmount: 300,
    status: "ready",
    items: [
      { name: "Kopi Susu Sachet (1 Renceng)", qty: 1 },
      { name: "Keripik Kentang Renyah 68g", qty: 2 },
      { name: "Air Mineral Botol 600ml (Isi 6)", qty: 1 },
    ],
    createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
  },
  {
    id: "drv-ord-103",
    orderNumber: "PDM-9R3W60D2",
    merchantName: "Minimart Asrama Mahasiswa",
    merchantCoverUrl: MEDIA.merchants.minimartAsrama.cover.src,
    merchantAddress: "Area Asrama Mahasiswa No. 3",
    merchantLat: -6.3648,
    merchantLng: 106.8215,
    customerName: "Rizky Ramadhan",
    customerPhone: "6281234560088",
    deliveryLabel: "Asrama Putra Blok B",
    deliveryAddress: "Kamar Lantai Dasar Pos Masuk Blok B",
    deliveryNotes: "Titip di meja penjaga asrama",
    deliveryLat: -6.3639,
    deliveryLng: 106.8232,
    distanceKm: 0.4,
    deliveryFee: 5000,
    netEarning: 4750,
    commissionAmount: 250,
    status: "ready",
    items: [
      { name: "Sabun Mandi Cair Refill 450ml", qty: 1 },
      { name: "Susu UHT Full Cream 1 Liter", qty: 2 },
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
  },
];

const INITIAL_COMPLETED: DriverOrderDTO[] = [
  {
    id: "drv-done-1",
    orderNumber: "PDM-2L9P44K8",
    merchantName: "Warung Sembako Berkah",
    merchantCoverUrl: MEDIA.merchants.warungSembakoBerkah.cover.src,
    merchantAddress: "Jl. Margonda Kampus No. 14",
    merchantLat: -6.3592,
    merchantLng: 106.8285,
    customerName: "Sinta Maharani",
    customerPhone: "6281234560077",
    deliveryLabel: "Perpustakaan Pusat",
    deliveryAddress: "Teras Barat Perpustakaan Pusat",
    deliveryLat: -6.3612,
    deliveryLng: 106.8278,
    distanceKm: 0.5,
    deliveryFee: 6000,
    netEarning: 5700,
    commissionAmount: 300,
    status: "delivered",
    items: [
      { name: "Air Mineral Galon 19 Liter", qty: 1 },
      { name: "Gula Pasir Kristal Putih 1 kg", qty: 1 },
    ],
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
  },
  {
    id: "drv-done-2",
    orderNumber: "PDM-6T1N83V5",
    merchantName: "Toko Kelontong Padamara",
    merchantCoverUrl: MEDIA.merchants.kelontongPadamara.cover.src,
    merchantAddress: "Jl. Kampus Pusat Blok A No. 2",
    merchantLat: -6.3602,
    merchantLng: 106.827,
    customerName: "Adi Nugroho",
    customerPhone: "6281234560055",
    deliveryLabel: "Kos Griya Kampus",
    deliveryAddress: "Jl. Kukusan Teknik No. 21",
    deliveryLat: -6.3629,
    deliveryLng: 106.8249,
    distanceKm: 0.8,
    deliveryFee: 7000,
    netEarning: 6650,
    commissionAmount: 350,
    status: "delivered",
    items: [{ name: "Paket Mie Instan Goreng (5 pcs)", qty: 2 }],
    createdAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 160 * 60 * 1000).toISOString(),
  },
];

interface DriverStoreState {
  isOnline: boolean;
  driverLat: number;
  driverLng: number;
  activeOrder: DriverOrderDTO | null;
  availableOrders: DriverOrderDTO[];
  completedOrders: DriverOrderDTO[];
  payouts: DriverPayoutRecord[];
  vehicleProfile: DriverVehicleProfile;
  setOnline: (online: boolean) => void;
  setDriverCoords: (lat: number, lng: number) => void;
  claimOrderLocal: (orderId: string) => {
    success: boolean;
    message: string;
  };
  markPickedUpLocal: () => void;
  markDeliveredLocal: () => DriverOrderDTO | null;
  spawnSampleOrdersLocal: () => void;
  withdrawBalanceLocal: (
    amount: number,
    ewallet: DriverPayoutRecord["ewallet"],
    accountNumber: string
  ) => { success: boolean; message: string };
  updateVehicleProfile: (profile: DriverVehicleProfile) => void;
  addCustomerOrderLocal: (order: {
    id: string;
    orderNumber: string;
    merchantName: string;
    merchantLat: number;
    merchantLng: number;
    customerName: string;
    customerPhone: string;
    deliveryLabel: string;
    deliveryAddress: string;
    deliveryNotes?: string | null;
    deliveryLat: number;
    deliveryLng: number;
    deliveryFee: number;
    items: { name: string; qty: number }[];
  }) => void;
}

export const useDriverStore = create<DriverStoreState>()(
  persist(
    (set, get) => ({
      isOnline: true,
      driverLat: -6.361,
      driverLng: 106.826,
      activeOrder: null,
      availableOrders: SAMPLE_READY_POOL,
      completedOrders: INITIAL_COMPLETED,
      payouts: [],
      vehicleProfile: {
        phone: "081234560011",
        vehicleName: "Honda Beat Hitam",
        plateNumber: "B 4521 KMP",
      },

      setOnline: (online) => set({ isOnline: online }),

      setDriverCoords: (lat, lng) => set({ driverLat: lat, driverLng: lng }),

      claimOrderLocal: (orderId) => {
        const state = get();
        if (!state.isOnline) {
          return {
            success: false,
            message: "Aktifkan status Online terlebih dahulu untuk mengambil pesanan.",
          };
        }
        if (state.activeOrder) {
          return {
            success: false,
            message: "Selesaikan 1 pengantaran aktif Anda terlebih dahulu.",
          };
        }
        const target = state.availableOrders.find((o) => o.id === orderId);
        if (!target) {
          return {
            success: false,
            message: "Pesanan sudah diambil driver lain.",
          };
        }

        const claimed: DriverOrderDTO = {
          ...target,
          status: "driver_assigned",
        };
        set({
          activeOrder: claimed,
          availableOrders: state.availableOrders.filter((o) => o.id !== orderId),
          driverLat: target.merchantLat + 0.0007,
          driverLng: target.merchantLng - 0.0005,
        });
        useOrdersStore.getState().syncOrderStatusLocal(target.orderNumber, "driver_assigned", {
          name: "Dimas Saputra",
          phone: "6281234560011",
          studentId: "NIM 210678912",
        });
        return {
          success: true,
          message: `Pesanan ${target.orderNumber} berhasil diambil! Silakan menuju ${target.merchantName}.`,
        };
      },

      markPickedUpLocal: () => {
        const active = get().activeOrder;
        if (!active) return;
        set({
          activeOrder: {
            ...active,
            status: "picked_up",
          },
          driverLat: (active.merchantLat + active.deliveryLat) / 2,
          driverLng: (active.merchantLng + active.deliveryLng) / 2,
        });
        useOrdersStore.getState().syncOrderStatusLocal(active.orderNumber, "picked_up", {
          name: "Dimas Saputra",
          phone: "6281234560011",
          studentId: "NIM 210678912",
        });
      },

      markDeliveredLocal: () => {
        const active = get().activeOrder;
        if (!active) return null;
        const finished: DriverOrderDTO = {
          ...active,
          status: "delivered",
          completedAt: new Date().toISOString(),
        };
        set({
          activeOrder: null,
          completedOrders: [finished, ...get().completedOrders],
          driverLat: active.deliveryLat,
          driverLng: active.deliveryLng,
        });
        useOrdersStore.getState().syncOrderStatusLocal(active.orderNumber, "delivered", {
          name: "Dimas Saputra",
          phone: "6281234560011",
          studentId: "NIM 210678912",
        });
        return finished;
      },

      addCustomerOrderLocal: (order) => {
        const distanceKm = Math.max(
          0.1,
          Math.sqrt(
            Math.pow(order.deliveryLat - order.merchantLat, 2) * 111 +
              Math.pow(order.deliveryLng - order.merchantLng, 2) * 111
          )
        );
        const commissionAmount = Math.round(
          (order.deliveryFee * SITE_CONFIG.defaultFees.commissionPercent) / 100
        );
        const fresh: DriverOrderDTO = {
          id: `drv-${order.id}`,
          orderNumber: order.orderNumber,
          merchantName: order.merchantName,
          merchantCoverUrl: MEDIA.merchants.kelontongPadamara.cover.src,
          merchantAddress: "Jl. Kampus Pusat Blok A No. 2",
          merchantLat: order.merchantLat,
          merchantLng: order.merchantLng,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          deliveryLabel: order.deliveryLabel,
          deliveryAddress: order.deliveryAddress,
          deliveryNotes: order.deliveryNotes,
          deliveryLat: order.deliveryLat,
          deliveryLng: order.deliveryLng,
          distanceKm: Number(distanceKm.toFixed(1)),
          deliveryFee: order.deliveryFee,
          netEarning: order.deliveryFee - commissionAmount,
          commissionAmount,
          status: "ready",
          items: order.items,
          createdAt: new Date().toISOString(),
        };
        set({ availableOrders: [fresh, ...get().availableOrders] });
      },

      spawnSampleOrdersLocal: () => {
        const suffix = Math.floor(1000 + Math.random() * 9000);
        const fresh: DriverOrderDTO = {
          id: `drv-ord-${Date.now()}`,
          orderNumber: `PDM-NEW${suffix}`,
          merchantName: "Toko Kelontong Padamara",
          merchantCoverUrl: MEDIA.merchants.kelontongPadamara.cover.src,
          merchantAddress: "Jl. Kampus Pusat Blok A No. 2",
          merchantLat: -6.3602,
          merchantLng: 106.827,
          customerName: "Mahasiswa Kampus",
          customerPhone: "6281234560001",
          deliveryLabel: "Gedung Perpustakaan Lt. 1",
          deliveryAddress: "Area Lobi Utama Perpustakaan Kampus",
          deliveryNotes: "Hubungi via WhatsApp saat sampai",
          deliveryLat: -6.3615,
          deliveryLng: 106.8276,
          distanceKm: 0.5,
          deliveryFee: 6000,
          netEarning: 5700,
          commissionAmount: 300,
          status: "ready",
          items: [
            { name: "Minyak Goreng Pouch 1 Liter", qty: 1 },
            { name: "Paket Mie Instan Goreng (5 pcs)", qty: 1 },
          ],
          createdAt: new Date().toISOString(),
        };
        set({ availableOrders: [fresh, ...get().availableOrders] });
      },

      withdrawBalanceLocal: (amount, ewallet, accountNumber) => {
        const state = get();
        const totalEarned = state.completedOrders.reduce(
          (sum, o) => sum + o.netEarning,
          0
        );
        const totalWithdrawn = state.payouts.reduce(
          (sum, p) => sum + p.amount,
          0
        );
        const availableBalance = totalEarned - totalWithdrawn;

        if (amount <= 0 || amount > availableBalance) {
          return {
            success: false,
            message: "Saldo belum mencukupi untuk penarikan ini.",
          };
        }

        const record: DriverPayoutRecord = {
          id: `pay-${Date.now()}`,
          amount,
          ewallet,
          accountNumber,
          createdAt: new Date().toISOString(),
        };
        set({ payouts: [record, ...state.payouts] });
        return {
          success: true,
          message: `Penarikan ke ${ewallet} (${accountNumber}) berhasil diproses!`,
        };
      },

      updateVehicleProfile: (profile) => set({ vehicleProfile: profile }),
    }),
    {
      name: "padamara_driver_workspace_v1",
    }
  )
);

