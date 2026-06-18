"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type { WalletState, NetworkType } from "@/types";
import {
  connectFreighter,
  getFreighterAddress,
  getFreighterNetwork,
} from "@/lib/stellar/freighter";

interface WalletStore extends WalletState {
  isLoading: boolean;
  error: string | null;
  setState: (partial: Partial<WalletStore>) => void;
  connect: () => Promise<void>;
  disconnect: () => void;
  refresh: () => Promise<void>;
}

const DEFAULT_NETWORK = (process.env.NEXT_PUBLIC_STELLAR_NETWORK as NetworkType) || "testnet";

export const useWalletStore = create<WalletStore>((set, get) => ({
  connected: false,
  publicKey: null,
  network: DEFAULT_NETWORK,
  balance: null,
  isLoading: false,
  error: null,

  setState: (partial) => set(partial),

  connect: async () => {
    set({ isLoading: true, error: null });
    try {
      const publicKey = await connectFreighter();
      const network = ((await getFreighterNetwork())?.toLowerCase() as NetworkType) || DEFAULT_NETWORK;
      set({ connected: true, publicKey, network, isLoading: false });
    } catch (e) {
      set({
        isLoading: false,
        error: e instanceof Error ? e.message : "Wallet connection failed",
      });
    }
  },

  disconnect: () => set({ connected: false, publicKey: null, balance: null, error: null }),

  refresh: async () => {
    const address = await getFreighterAddress();
    if (address) {
      const network = ((await getFreighterNetwork())?.toLowerCase() as NetworkType) || get().network;
      set({ connected: true, publicKey: address, network });
    }
  },
}));

/**
 * Hook wrapper. On mount it silently restores a previously-authorised session
 * (Freighter remembers granted access) without prompting the user.
 */
export function useWallet() {
  const store = useWalletStore();
  const refresh = useWalletStore((s) => s.refresh);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return store;
}
