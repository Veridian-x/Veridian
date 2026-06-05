"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, QrCode, Package } from "lucide-react";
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
      <div className="text-center mb-12">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto mb-6">
          <Search className="w-8 h-8 text-brand-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Track a Product</h1>
        <p className="text-gray-400">Enter a Product ID or scan its QR code to view the full chain of custody on Stellar.</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          type="text"
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          placeholder="PROD-A1B2C3D4E5F6"
          className={cn(
            "flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white",
            "placeholder-gray-600 font-mono text-sm",
            "focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50",
            "transition-colors"
          )}
        />
        <Button type="submit" size="lg" disabled={!productId.trim()}>
          <Search className="w-4 h-4" /> Track
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-800" />
        <span className="text-xs text-gray-600">or</span>
        <div className="flex-1 h-px bg-gray-800" />
      </div>

      <button className="mt-6 w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-gray-700 text-gray-500 hover:border-brand-500/40 hover:text-gray-300 transition-colors">
        <QrCode className="w-5 h-5" />
        <span className="text-sm">Scan QR code (camera)</span>
      </button>

      {/* Demo links */}
      <div className="mt-12">
        <p className="text-xs text-gray-600 mb-3 text-center">Try a demo product:</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {["PROD-A1B2C3D4E5F6", "PROD-X9Y8Z7W6V5U4"].map((id) => (
            <button
              key={id}
              onClick={() => router.push(`/track/${id}`)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs text-gray-400 hover:text-white font-mono transition-colors"
            >
              <Package className="w-3 h-3" /> {id}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
