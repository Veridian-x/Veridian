"use client";

import Link from "next/link";
import { MapPin, Package, CheckCircle2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { statusColor, formatTimestamp } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const lastEvent = product.events.at(-1);

  return (
    <Link href={`/track/${product.id}`} className="block group">
      <Card hover className="h-full">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500/20 to-brand-500/0 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
              <Package className="w-5 h-5 text-brand-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-white group-hover:text-brand-300 transition-colors truncate">
                {product.name}
              </h3>
              <p className="text-xs text-gray-500 font-mono truncate">{product.id}</p>
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${statusColor(product.currentStatus)}`}>
            {product.currentStatus.replace(/_/g, " ")}
          </span>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <MapPin className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
            <span className="truncate">
              {product.currentLocation.city}, {product.currentLocation.country}
            </span>
          </div>
          {product.certifications.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
              <span>
                {product.certifications.length} certification{product.certifications.length > 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span>{product.events.length} events</span>
            {lastEvent && <span>· {formatTimestamp(lastEvent.timestamp)}</span>}
          </div>
          <span className="flex items-center gap-1 text-xs text-brand-400 font-medium">
            View chain
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Card>
    </Link>
  );
}
