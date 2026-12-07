"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartMerchant {
  id: string;
  slug: string;
  name: string;
  lat: number;
  lng: number;
}

export interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  qty: number;
  notes?: string;
}

interface CartStoreState {
  merchant: CartMerchant | null;
  items: CartItem[];
  addItem: (
    merchant: CartMerchant,
    item: Omit<CartItem, "qty">,
    qty?: number
  ) => { conflict: boolean };
  replaceCartWithItem: (
    merchant: CartMerchant,
    item: Omit<CartItem, "qty">,
    qty?: number
  ) => void;
  updateQty: (menuItemId: string, qty: number) => void;
  updateNotes: (menuItemId: string, notes: string) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      merchant: null,
      items: [],

      addItem: (merchant, item, qty = 1) => {
        const state = get();
        if (
          state.merchant &&
          state.merchant.id !== merchant.id &&
          state.items.length > 0
        ) {
          return { conflict: true };
        }

        const existing = state.items.find(
          (i) => i.menuItemId === item.menuItemId
        );
        const nextItems = existing
          ? state.items.map((i) =>
              i.menuItemId === item.menuItemId
                ? {
                    ...i,
                    qty: i.qty + qty,
                    notes: item.notes ?? i.notes,
                  }
                : i
            )
          : [...state.items, { ...item, qty }];

        set({ merchant, items: nextItems });
        return { conflict: false };
      },

      replaceCartWithItem: (merchant, item, qty = 1) => {
        set({
          merchant,
          items: [{ ...item, qty }],
        });
      },

      updateQty: (menuItemId, qty) => {
        if (qty <= 0) {
          const next = get().items.filter((i) => i.menuItemId !== menuItemId);
          set({
            items: next,
            merchant: next.length === 0 ? null : get().merchant,
          });
          return;
        }
        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, qty } : i
          ),
        });
      },

      updateNotes: (menuItemId, notes) => {
        set({
          items: get().items.map((i) =>
            i.menuItemId === menuItemId ? { ...i, notes } : i
          ),
        });
      },

      removeItem: (menuItemId) => {
        const next = get().items.filter((i) => i.menuItemId !== menuItemId);
        set({
          items: next,
          merchant: next.length === 0 ? null : get().merchant,
        });
      },

      clearCart: () => set({ merchant: null, items: [] }),
    }),
    {
      name: "padamara_cart_v1",
    }
  )
);

