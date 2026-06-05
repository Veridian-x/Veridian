"use client";

import { useState, useEffect, useCallback } from "react";
import { create } from "zustand";
import type { WalletState, NetworkType } from "@/types";

interface WalletStore extends WalletState {
  connect: () => Promise<void>;
  disconnect: () => void;
  setNetwork: (network: NetworkType) => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  connected: false,
  publicKey: null,
  network: (process.env.NEXT_PUBLIC_STELLAR_NETWORK as NetworkType) || "testnet",
  balance: null,

  connect: async () => {
    if (typeof window === "undefined") return;

    // Freighter wallet integration
    const freighter = (window as Window & { freighter?: { getPublicKey: () => Promise<string>; isConnected: () => Promise<boolean> } }).freighter;
    if (!freighter) {
      throw new Error("Freighter wallet not found. Install it from freighter.app");
    }

    const isConnected = await freighter.isConnected();
    if (!isConnected) throw new Error("Please connect your Freighter wallet first.");

    const publicKey = await freighter.getPublicKey();
    set({ connected: true, publicKey });
  },

  disconnect: () => set({ connected: false, publicKey: null, balance: null }),

  setNetwork: (network) => set({ network }),
}));

export function useWallet() {
  const store = useWalletStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await store.connect();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Wallet connection failed");
    } finally {
      setIsLoading(false);
    }
  }, [store]);

  return { ...store, connect, isLoading, error };
}
