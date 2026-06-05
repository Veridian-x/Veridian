"use client";

import Link from "next/link";
import { MapPin, Package, CheckCircle2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { statusColor, formatTimestamp } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const lastEvent = product.events.at(-1);

  return (
    <Card className="hover:border-gray-600 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
            <Package className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white group-hover:text-brand-300 transition-colors">{product.name}</h3>
            <p className="text-xs text-gray-500 font-mono">{product.id}</p>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor(product.currentStatus)}`}>
          {product.currentStatus.replace("_", " ")}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <MapPin className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
          <span>{product.currentLocation.city}, {product.currentLocation.country}</span>
        </div>
        {product.certifications.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
            <span>{product.certifications.length} certification{product.certifications.length > 1 ? "s" : ""}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-800 pt-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-600">{product.events.length} events</span>
          {lastEvent && (
            <span className="text-xs text-gray-600">· {formatTimestamp(lastEvent.timestamp)}</span>
          )}
        </div>
        <Link
          href={`/track/${product.id}`}
          className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors font-medium"
        >
          View chain <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </Card>
  );
}
