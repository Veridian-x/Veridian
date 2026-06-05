import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventTimeline } from "@/components/supply-chain/EventTimeline";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { statusColor, formatTimestamp, truncateAddress, explorerUrl } from "@/lib/utils";
import { MapPin, Package, ShieldCheck, ExternalLink, Building2, Tag } from "lucide-react";

// In production this hits the API or reads from Soroban directly
async function getProduct(productId: string) {
  const MOCK: Record<string, import("@/types").Product> = {
    "PROD-A1B2C3D4E5F6": {
      id: "PROD-A1B2C3D4E5F6",
      name: "Organic Arabica Coffee Beans",
      sku: "COFFEE-001",
      category: "Food & Beverage",
      manufacturer: "Ethiopian Highland Farms",
      manufacturerPublicKey: "GCKFBEIYV2U22KR4MOOQ2LBK4AFPOF4ZGI6DRH5JK2XBQXODUQPXZF",
      origin:          { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" },
      createdAt:       1_717_200_000,
      currentStatus:   "in_transit",
      currentLocation: { lat: 51.507, lng: -0.127, city: "London", country: "United Kingdom", countryCode: "GB" },
      events: [
        { id: "ev1", productId: "PROD-A1B2C3D4E5F6", eventType: "MANUFACTURE", timestamp: 1_717_200_000, actor: "Ethiopian Highland Farms", actorPublicKey: "GCKFBEIYV2U22KR4MOOQ2LBK4AFPOF4ZGI6DRH5JK2XBQXODUQPXZF", location: { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" }, metadata: { batch: "2024-Q2-001", weight_kg: "500" }, txHash: "abc123def456abc123def456abc123def456abc123def456abc123def456abc1", ledger: 48_200_100, verified: true },
        { id: "ev2", productId: "PROD-A1B2C3D4E5F6", eventType: "QUALITY_CHECK", timestamp: 1_717_280_000, actor: "Ethiopian Coffee Authority", actorPublicKey: "GECAET123456789GECAET123456789GECAET123456789GECAET123456", location: { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" }, metadata: { moisture: "11.5%", grade: "AA" }, txHash: "qcheck123qcheck123qcheck123qcheck123qcheck123qcheck123qcheck1", ledger: 48_210_000, verified: true },
        { id: "ev3", productId: "PROD-A1B2C3D4E5F6", eventType: "SHIP",          timestamp: 1_717_400_000, actor: "DHL Freight",              actorPublicKey: "GDHL000FREIGHT000DHL000FREIGHT000DHL000FREIGHT000DHL000FRE", location: { lat: 11.546, lng: 43.145, city: "Djibouti", country: "Djibouti", countryCode: "DJ" }, metadata: { vessel: "MSC Oscar", bill_of_lading: "BOL-2024-1234", container: "MSCU1234567" }, txHash: "def789ghi012def789ghi012def789ghi012def789ghi012def789ghi012def7", ledger: 48_250_000, verified: true },
      ],
      certifications: [
        { id: "cert1", name: "Fair Trade Certified", issuer: "Fair Trade USA", issuedAt: 1_700_000_000, documentHash: "sha256:abc123", txHash: "certabc123certabc123certabc123" },
        { id: "cert2", name: "USDA Organic",         issuer: "USDA AMS",       issuedAt: 1_700_100_000, documentHash: "sha256:def456", txHash: "certdef456certdef456certdef456" },
      ],
      metadata: { grade: "AA", altitude_m: "1800-2200", processing: "Washed" },
    },
  };
  return MOCK[productId] ?? null;
}

export async function generateMetadata({ params }: { params: { productId: string } }): Promise<Metadata> {
  const product = await getProduct(params.productId);
  return {
    title: product ? `${product.name} — Chain` : "Product Not Found",
  };
}

export default async function ProductChainPage({ params }: { params: { productId: string } }) {
  const product = await getProduct(params.productId);
  if (!product) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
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
                {product.currentStatus.replace("_", " ")}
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
        {/* Timeline */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Chain of Custody ({product.events.length} events)</CardTitle>
            </CardHeader>
            <CardContent>
              <EventTimeline events={product.events} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Product Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row icon={Tag}       label="SKU"          value={product.sku} mono />
              <Row icon={Package}   label="Category"     value={product.category} />
              <Row icon={Building2} label="Manufacturer" value={product.manufacturer} />
              <Row icon={MapPin}    label="Origin"       value={`${product.origin.city}, ${product.origin.country}`} />
              <Row icon={MapPin}    label="Current"      value={`${product.currentLocation.city}, ${product.currentLocation.country}`} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Manufacturer</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500 font-mono break-all">{product.manufacturerPublicKey}</p>
              <a
                href={`https://stellar.expert/explorer/testnet/account/${product.manufacturerPublicKey}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors"
              >
                View on Stellar Expert <ExternalLink className="w-3 h-3" />
              </a>
            </CardContent>
          </Card>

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
