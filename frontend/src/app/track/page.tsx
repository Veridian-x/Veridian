"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, QrCode, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function TrackPage() {
  const [productId, setProductId] = useState("");
  const router = useRouter();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = productId.trim();
    if (trimmed) router.push(`/track/${encodeURIComponent(trimmed)}`);
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-24">
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/20 to-brand-500/0 border border-brand-500/20 flex items-center justify-center mx-auto mb-6 shadow-glow-sm">
          <Search className="w-7 h-7 text-brand-300" />
          <ScanLine className="absolute w-7 h-7 text-brand-400/40 animate-pulse-slow" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
          Track a <span className="gradient-text">Product</span>
        </h1>
        <p className="text-gray-400 max-w-md mx-auto">
          Enter a Product ID to view its complete, tamper-proof chain of custody on Stellar.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="flex gap-3 animate-fade-in-up"
        style={{ animationDelay: "80ms" }}
      >
        <input
          type="text"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          placeholder="PROD-A1B2C3D4E5F6"
          className={cn(
            "flex-1 glass rounded-xl px-4 py-3 text-white",
            "placeholder-gray-600 font-mono text-sm",
            "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/40",
            "transition-all"
          )}
        />
        <Button type="submit" size="lg" disabled={!productId.trim()}>
          <Search className="w-4 h-4" /> Track
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-white/5" />
        <span className="text-xs text-gray-600">or</span>
        <div className="flex-1 h-px bg-white/5" />
      </div>

      <div className="mt-6 w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-white/10 text-gray-600">
        <QrCode className="w-5 h-5" />
        <span className="text-sm">QR scanning coming soon</span>
      </div>
    </div>
  );
}
