"use client";

import Link from "next/link";
import { AlertTriangle, Package, RefreshCw } from "lucide-react";
import { ChainStatsGrid } from "@/components/supply-chain/ChainStats";
import { ProductCard } from "@/components/supply-chain/ProductCard";
import { useChainStats, useProducts } from "@/hooks/useProduct";
import type { ChainStats } from "@/types";

const EMPTY_STATS: ChainStats = {
  totalProducts: 0,
  activeTracking: 0,
  verifiedEvents: 0,
  registeredActors: 0,
  averageChainLength: 0,
  totalTransactions: 0,
};

export function DashboardClient() {
  const stats = useChainStats();
  const products = useProducts({ limit: 12 });

  const apiError = stats.error || products.error;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-white">Chain Overview</h1>
        <p className="text-gray-500 text-sm mt-1">
          Live snapshot of the Veridian network on Stellar {(process.env.NEXT_PUBLIC_STELLAR_NETWORK ?? "testnet")}
        </p>
      </div>

      {apiError && (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-yellow-700/40 bg-yellow-900/10 text-yellow-300 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {apiError instanceof Error ? apiError.message : "Failed to load network data."}
        </div>
      )}

      <ChainStatsGrid stats={stats.data ?? EMPTY_STATS} loading={stats.isLoading} />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Products</h2>
          <Link href="/track" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
            View all →
          </Link>
        </div>

        {products.isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-44 rounded-xl border border-gray-800 bg-gray-900/40 animate-pulse" />
            ))}
          </div>
        ) : products.data && products.data.items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.data.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-16 rounded-xl border border-dashed border-gray-800">
            <Package className="w-10 h-10 text-gray-700 mb-4" />
            <p className="text-gray-400 mb-1">No products registered yet</p>
            <p className="text-gray-600 text-sm mb-6">Register your first product to anchor it on Stellar.</p>
            <div className="flex gap-3">
              <Link href="/register" className="text-sm text-brand-400 hover:text-brand-300">Register a product →</Link>
              <button
                onClick={() => products.refetch()}
                className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
