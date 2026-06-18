"use client";

import { useWallet } from "@/hooks/useWallet";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut, ChevronDown, Copy, Check } from "lucide-react";
import { truncateAddress } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

export function WalletButton() {
  const { connected, publicKey, connect, disconnect, isLoading, error } = useWallet();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function copy() {
    if (!publicKey) return;
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (connected && publicKey) {
    return (
      <div className="relative" ref={ref}>
        <Button variant="secondary" size="sm" onClick={() => setOpen((v) => !v)} className="font-mono">
          <span className="w-2 h-2 rounded-full bg-brand-400 shadow-glow-sm animate-glow-pulse" />
          {truncateAddress(publicKey)}
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </Button>

        {open && (
          <div className="absolute right-0 mt-2 w-64 rounded-2xl glass shadow-card z-50 p-2 animate-fade-in">
            <div className="px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Connected account</p>
              <p className="text-xs text-gray-300 font-mono break-all leading-relaxed">{publicKey}</p>
            </div>
            <div className="border-t border-white/5 mt-1 pt-1 space-y-0.5">
              <button
                onClick={copy}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:bg-white/5 rounded-xl transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-brand-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy address"}
              </button>
              <button
                onClick={() => {
                  disconnect();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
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
      {error && <p className="text-xs text-red-400 max-w-[200px] text-right">{error}</p>}
    </div>
  );
}
