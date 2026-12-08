"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MEDIA } from "@/config/media";
import type { OrderStatus } from "@/types/database.types";

export interface CustomerOrderItemDTO {
  name: string;
  price: number;
  qty: number;
  imageUrl?: string | null;
  notes?: string | null;
}

export interface CustomerOrderDTO {
  id: string;
  orderNumber: string;
  merchantId: string;
  merchantSlug: string;
  merchantName: string;
  merchantLat: number;
  merchantLng: number;
  status: OrderStatus;
  paymentMethod: "qris" | "ewallet";
  ewalletChannel?: string | null;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  deliveryLabel: string;
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLng: number;
  deliveryNotes?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  driverStudentId?: string | null;
  driverLat?: number | null;
  driverLng?: number | null;
  items: CustomerOrderItemDTO[];
  createdAt: string;
}

export const ACTIVE_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "pending_payment",
  "paid",
  "accepted",
  "preparing",
  "ready",
  "driver_assigned",
  "picked_up",
]);

export function isOrderInProgress(status: OrderStatus): boolean {
  return ACTIVE_ORDER_STATUSES.has(status);
}

export function generateOrderCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PDM-${code}`;
}

const INITIAL_DEMO_ORDERS: CustomerOrderDTO[] = [
  {
    id: "ord-live-1",
    orderNumber: "PDM-8K4F29A1",
    merchantId: "50000000-0000-0000-0000-000000000001",
    merchantSlug: "toko-kelontong-padamara",
    merchantName: "Toko Kelontong Padamara",
    merchantLat: -6.3602,
    merchantLng: 106.827,
    status: "picked_up",
    paymentMethod: "qris",
    subtotal: 47500,
    deliveryFee: 5000,
    serviceFee: 1500,
    total: 54000,
    deliveryLabel: "Kos Putri Melati",
    deliveryAddress: "Jl. Kampus Utama Gang 3 No. 12, Kukusan, Depok",
    deliveryLat: -6.3621,
    deliveryLng: 106.8245,
    deliveryNotes: "Gerbang hijau, titip di meja depan",
    driverName: "Dimas Saputra",
    driverPhone: "6281234560011",
    driverStudentId: "NIM 210678912",
    driverLat: -6.3613,
    driverLng: 106.8256,
    items: [
      {
        name: "Minyak Goreng Pouch 1 Liter",
        price: 18500,
        qty: 1,
        imageUrl: MEDIA.menu["minyak-goreng-1l"].src,
      },
      {
        name: "Telur Ayam Negeri Segar 1 kg",
        price: 29000,
        qty: 1,
        imageUrl: MEDIA.menu["telur-ayam-1kg"].src,
      },
    ],
    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-live-2",
    orderNumber: "PDM-3M9D72C4",
    merchantId: "50000000-0000-0000-0000-000000000003",
    merchantSlug: "kios-harian-kampus",
    merchantName: "Kios Harian Kampus",
    merchantLat: -6.3635,
    merchantLng: 106.823,
    status: "preparing",
    paymentMethod: "ewallet",
    ewalletChannel: "DANA",
    subtotal: 27500,
    deliveryFee: 5000,
    serviceFee: 1500,
    total: 34000,
    deliveryLabel: "Kos Putri Melati",
    deliveryAddress: "Jl. Kampus Utama Gang 3 No. 12, Kukusan, Depok",
    deliveryLat: -6.3621,
    deliveryLng: 106.8245,
    items: [
      {
        name: "Kopi Susu Sachet (1 Renceng)",
        price: 16000,
        qty: 1,
        imageUrl: MEDIA.menu["kopi-sachet-renceng"].src,
      },
      {
        name: "Keripik Kentang Renyah 68g",
        price: 11500,
        qty: 1,
        imageUrl: MEDIA.menu["keripik-kentang-rumput-laut"].src,
      },
    ],
    createdAt: new Date(Date.now() - 7 * 60 * 1000).toISOString(),
  },
  {
    id: "ord-hist-1",
    orderNumber: "PDM-1H5B84E2",
    merchantId: "50000000-0000-0000-0000-000000000006",
    merchantSlug: "minimart-asrama",
    merchantName: "Minimart Asrama Mahasiswa",
    merchantLat: -6.3648,
    merchantLng: 106.8215,
    status: "delivered",
    paymentMethod: "qris",
    subtotal: 44000,
    deliveryFee: 5000,
    serviceFee: 1500,
    total: 50500,
    deliveryLabel: "Gedung Fakultas Teknik",
    deliveryAddress: "Lobi Utama Fakultas Teknik, Area Kampus Padamara",
    deliveryLat: -6.3612,
    deliveryLng: 106.8268,
    driverName: "Dimas Saputra",
    driverPhone: "6281234560011",
    driverStudentId: "NIM 210678912",
    items: [
      {
        name: "Sabun Mandi Cair Refill 450ml",
        price: 24500,
        qty: 1,
        imageUrl: MEDIA.menu["sabun-mandi-cair"].src,
      },
      {
        name: "Susu UHT Full Cream 1 Liter",
        price: 19500,
        qty: 1,
        imageUrl: MEDIA.menu["susu-uht-1l"].src,
      },
    ],
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
];

interface OrdersStoreState {
  orders: CustomerOrderDTO[];
  hydrateServerOrders: (serverOrders: CustomerOrderDTO[]) => void;
  addOrderLocal: (order: CustomerOrderDTO) => void;
  advanceDemoOrderStatus: (orderId: string) => void;
  syncOrderStatusLocal: (
    orderNumber: string,
    status: OrderStatus,
    driver?: { name: string; phone: string; studentId: string }
  ) => void;
  cancelOrderLocal: (orderId: string) => void;
}

const DEMO_FLOW: OrderStatus[] = [
  "paid",
  "accepted",
  "preparing",
  "ready",
  "driver_assigned",
  "picked_up",
  "delivered",
];

export const useOrdersStore = create<OrdersStoreState>()(
  persist(
    (set, get) => ({
      orders: INITIAL_DEMO_ORDERS,

      hydrateServerOrders: (serverOrders) => {
        set({ orders: serverOrders });
      },

      addOrderLocal: (order) => {
        set({ orders: [order, ...get().orders] });
      },

      advanceDemoOrderStatus: (orderId) => {
        set({
          orders: get().orders.map((o) => {
            if (o.id !== orderId) return o;
            const idx = DEMO_FLOW.indexOf(o.status);
            if (idx < 0 || idx >= DEMO_FLOW.length - 1) return o;
            const nextStatus = DEMO_FLOW[idx + 1] ?? o.status;
            const assignDriver =
              nextStatus === "driver_assigned" ||
              nextStatus === "picked_up" ||
              nextStatus === "delivered";
            return {
              ...o,
              status: nextStatus,
              driverName: assignDriver
                ? o.driverName ?? "Dimas Saputra"
                : o.driverName,
              driverPhone: assignDriver
                ? o.driverPhone ?? "6281234560011"
                : o.driverPhone,
              driverStudentId: assignDriver
                ? o.driverStudentId ?? "NIM 210678912"
                : o.driverStudentId,
              driverLat: assignDriver
                ? (o.merchantLat + o.deliveryLat) / 2
                : o.driverLat,
              driverLng: assignDriver
                ? (o.merchantLng + o.deliveryLng) / 2
                : o.driverLng,
            };
          }),
        });
      },

      syncOrderStatusLocal: (orderNumber, status, driver) => {
        set({
          orders: get().orders.map((order) =>
            order.orderNumber === orderNumber
              ? {
                  ...order,
                  status,
                  driverName: driver?.name ?? order.driverName,
                  driverPhone: driver?.phone ?? order.driverPhone,
                  driverStudentId: driver?.studentId ?? order.driverStudentId,
                }
              : order
          ),
        });
      },

      cancelOrderLocal: (orderId) => {
        set({
          orders: get().orders.map((o) =>
            o.id === orderId && (o.status === "paid" || o.status === "pending_payment")
              ? { ...o, status: "cancelled" }
              : o
          ),
        });
      },
    }),
    {
      name: "padamara_customer_orders_v1",
    }
  )
);

