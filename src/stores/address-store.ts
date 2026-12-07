"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SavedAddressDTO } from "@/app/actions/addresses";

export interface LiveDetectedLocation {
  lat: number;
  lng: number;
  address: string;
  shortArea: string;
  detectedAt: string;
}

const DEFAULT_DEMO_ADDRESSES: SavedAddressDTO[] = [
  {
    id: "addr-demo-1",
    label: "Kos Putri Melati",
    address: "Jl. Kampus Utama Gang 3 No. 12, Kukusan, Depok",
    lat: -6.3621,
    lng: 106.8245,
    notes: "Gerbang hijau, titip di meja depan",
    is_default: true,
    created_at: "2026-12-06T08:00:00Z",
  },
  {
    id: "addr-demo-2",
    label: "Gedung Fakultas Teknik",
    address: "Lobi Utama Fakultas Teknik, Area Kampus Padamara",
    lat: -6.3612,
    lng: 106.8268,
    notes: "Hubungi via WA saat sampai parkiran motor",
    is_default: false,
    created_at: "2026-12-06T09:00:00Z",
  },
];

/**
 * Guarantees strictly ONE address has is_default = true whenever at least 1 address exists.
 */
function normalizeSingleDefault(list: SavedAddressDTO[]): SavedAddressDTO[] {
  if (list.length === 0) return [];
  const defaultIdx = list.findIndex((a) => a.is_default);
  const activeIdx = defaultIdx >= 0 ? defaultIdx : 0;
  return list.map((item, idx) => ({
    ...item,
    is_default: idx === activeIdx,
  }));
}

interface AddressStoreState {
  addresses: SavedAddressDTO[];
  liveLocation: LiveDetectedLocation | null;
  hydrateFromServer: (serverAddresses: SavedAddressDTO[]) => void;
  setLiveLocation: (loc: LiveDetectedLocation | null) => void;
  addAddressLocal: (
    input: Omit<SavedAddressDTO, "id" | "created_at"> & { id?: string }
  ) => SavedAddressDTO;
  updateAddressLocal: (
    id: string,
    input: Omit<SavedAddressDTO, "id" | "created_at">
  ) => void;
  setDefaultAddressLocal: (id: string) => void;
  deleteAddressLocal: (id: string) => void;
}

export const useAddressStore = create<AddressStoreState>()(
  persist(
    (set, get) => ({
      addresses: DEFAULT_DEMO_ADDRESSES,
      liveLocation: null,

      hydrateFromServer: (serverAddresses) => {
        set({ addresses: normalizeSingleDefault(serverAddresses) });
      },

      setLiveLocation: (loc) => {
        set({ liveLocation: loc });
      },

      addAddressLocal: (input) => {
        const current = get().addresses;
        const shouldBeDefault = input.is_default || current.length === 0;
        const created: SavedAddressDTO = {
          id: input.id ?? `addr-${Date.now()}`,
          label: input.label,
          address: input.address,
          lat: input.lat,
          lng: input.lng,
          notes: input.notes,
          is_default: shouldBeDefault,
          created_at: new Date().toISOString(),
        };

        const next = shouldBeDefault
          ? [
              created,
              ...current.map((a) => ({ ...a, is_default: false })),
            ]
          : normalizeSingleDefault([...current, created]);

        set({ addresses: next });
        return created;
      },

      updateAddressLocal: (id, input) => {
        const current = get().addresses;
        const nextRaw = current.map((a) => {
          if (a.id === id) {
            return {
              ...a,
              label: input.label,
              address: input.address,
              lat: input.lat,
              lng: input.lng,
              notes: input.notes,
              is_default: input.is_default,
            };
          }
          return input.is_default ? { ...a, is_default: false } : a;
        });
        set({ addresses: normalizeSingleDefault(nextRaw) });
      },

      setDefaultAddressLocal: (id) => {
        const current = get().addresses;
        if (!current.some((a) => a.id === id)) return;
        set({
          addresses: current.map((a) => ({
            ...a,
            is_default: a.id === id,
          })),
        });
      },

      deleteAddressLocal: (id) => {
        const remaining = get().addresses.filter((a) => a.id !== id);
        set({ addresses: normalizeSingleDefault(remaining) });
      },
    }),
    {
      name: "padamara_addresses_v1",
    }
  )
);

export function getPrimaryAddress(
  addresses: SavedAddressDTO[]
): SavedAddressDTO | null {
  return addresses.find((a) => a.is_default) ?? addresses[0] ?? null;
}

