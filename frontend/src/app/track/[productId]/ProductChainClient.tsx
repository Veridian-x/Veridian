"use client";

import Link from "next/link";
import { MapPin, Package, ShieldCheck, ExternalLink, Building2, Tag, AlertTriangle } from "lucide-react";
import { EventTimeline } from "@/components/supply-chain/EventTimeline";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useProduct } from "@/hooks/useProduct";
import { statusColor, formatTimestamp, accountExplorerUrl } from "@/lib/utils";
import { ApiError } from "@/lib/api/client";

const NETWORK = process.env.NEXT_PUBLIC_STELLAR_NETWORK ?? "testnet";

export function ProductChainClient({ productId }: { productId: string }) {
  const { data: product, isLoading, error } = useProduct(productId);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="h-12 w-64 rounded bg-gray-800 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 rounded-xl bg-gray-900/40 border border-gray-800 animate-pulse" />
          <div className="h-64 rounded-xl bg-gray-900/40 border border-gray-800 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <AlertTriangle className="w-10 h-10 text-yellow-500 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">
          {notFound ? "Product Not Found" : "Unable to Load Product"}
        </h1>
        <p className="text-gray-500 mb-8 max-w-sm">
          {notFound
            ? `No chain of custody exists for "${productId}" on this network.`
            : error instanceof Error
              ? error.message
              : "Something went wrong."}
        </p>
        <Link href="/track">
          <Button>Track Another</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
            <Package className="w-6 h-6 text-brand-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-white">{product.name}</h1>
            <div className="flex items-center gap-3 flex-wrap mt-1">
              <span className="font-mono text-xs text-gray-500">{product.id}</span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor(product.currentStatus)}`}>
                {product.currentStatus.replace(/_/g, " ")}
              </span>
              {product.certifications.length > 0 && (
                <Badge variant="verified">
                  <ShieldCheck className="w-3 h-3" />
                  {product.certifications.length} certified
                </Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Chain of Custody ({product.events.length} events)</CardTitle>
            </CardHeader>
            <CardContent>
              {product.events.length > 0 ? (
                <EventTimeline events={product.events} network={NETWORK} />
              ) : (
                <p className="text-gray-500 text-sm py-8 text-center">No events recorded yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Product Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row icon={Tag} label="SKU" value={product.sku} mono />
              <Row icon={Package} label="Category" value={product.category} />
              <Row icon={Building2} label="Manufacturer" value={product.manufacturer} />
              <Row icon={MapPin} label="Origin" value={`${product.origin.city}, ${product.origin.country}`} />
              <Row icon={MapPin} label="Current" value={`${product.currentLocation.city}, ${product.currentLocation.country}`} />
            </CardContent>
          </Card>

          {product.manufacturerPublicKey && (
            <Card>
              <CardHeader><CardTitle className="text-base">Manufacturer Account</CardTitle></CardHeader>
              <CardContent>
                <p className="text-xs text-gray-500 font-mono break-all">{product.manufacturerPublicKey}</p>
                <a
                  href={accountExplorerUrl(product.manufacturerPublicKey, NETWORK)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors"
                >
                  View on Stellar Expert <ExternalLink className="w-3 h-3" />
                </a>
              </CardContent>
            </Card>
          )}

          {product.certifications.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Certifications</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {product.certifications.map((cert) => (
                  <div key={cert.id} className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-white">{cert.name}</p>
                      <p className="text-xs text-gray-500">{cert.issuer} · {formatTimestamp(cert.issuedAt)}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ icon: Icon, label, value, mono }: { icon: React.ElementType; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="w-3.5 h-3.5 text-gray-600 flex-shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-gray-200 truncate ${mono ? "font-mono text-xs" : "text-sm"}`}>{value}</p>
      </div>
    </div>
  );
}
