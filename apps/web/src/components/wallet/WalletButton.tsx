"use client";

import { useWallet } from "@/hooks/useWallet";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut, ChevronDown } from "lucide-react";
import { truncateAddress } from "@/lib/utils";
import { useState } from "react";

export function WalletButton() {
  const { connected, publicKey, connect, disconnect, isLoading, error } = useWallet();
  const [open, setOpen] = useState(false);

  if (connected && publicKey) {
    return (
      <div className="relative">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setOpen((v) => !v)}
          className="font-mono"
        >
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
          {truncateAddress(publicKey)}
          <ChevronDown className="w-3.5 h-3.5" />
        </Button>

        {open && (
          <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gray-700 bg-gray-900 shadow-2xl z-50 p-2">
            <div className="px-3 py-2 text-xs text-gray-500 font-mono break-all">{publicKey}</div>
            <div className="border-t border-gray-800 mt-1 pt-1">
              <button
                onClick={() => { disconnect(); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" /> Disconnect
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button size="sm" onClick={connect} loading={isLoading}>
        <Wallet className="w-4 h-4" />
        Connect Wallet
      </Button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
