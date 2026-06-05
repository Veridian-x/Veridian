import type { Metadata } from "next";
import { ChainStatsGrid } from "@/components/supply-chain/ChainStats";
import { ProductCard } from "@/components/supply-chain/ProductCard";
import type { ChainStats, Product } from "@/types";

export const metadata: Metadata = { title: "Dashboard" };

// Mock data — replaced with real API/contract calls once deployed
const MOCK_STATS: ChainStats = {
  totalProducts:     1_284,
  activeTracking:    342,
  verifiedEvents:    18_940,
  registeredActors:  97,
  averageChainLength: 6.4,
  totalTransactions: 23_115,
};

const MOCK_PRODUCTS: Product[] = [
  {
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
      { id: "ev1", productId: "PROD-A1B2C3D4E5F6", eventType: "MANUFACTURE", timestamp: 1_717_200_000, actor: "Ethiopian Highland Farms", actorPublicKey: "GCKF...PXZF", location: { lat: 9.145, lng: 40.489, city: "Addis Ababa", country: "Ethiopia", countryCode: "ET" }, metadata: { batch: "2024-Q2-001", weight_kg: "500" }, txHash: "abc123def456abc123def456abc123def456abc123def456abc123def456abc1", ledger: 48_200_100, verified: true },
      { id: "ev2", productId: "PROD-A1B2C3D4E5F6", eventType: "SHIP",        timestamp: 1_717_400_000, actor: "DHL Freight",              actorPublicKey: "GDHL...SHIP", location: { lat: 11.546, lng: 43.145, city: "Djibouti", country: "Djibouti", countryCode: "DJ" }, metadata: { vessel: "MSC Oscar", bill_of_lading: "BOL-2024-1234" }, txHash: "def789ghi012def789ghi012def789ghi012def789ghi012def789ghi012def7", ledger: 48_250_000, verified: true },
    ],
    certifications: [{ id: "cert1", name: "Fair Trade Certified", issuer: "Fair Trade USA", issuedAt: 1_700_000_000, documentHash: "sha256:abc", txHash: "cert123" }],
    metadata: { grade: "AA", altitude_m: "1800-2200" },
  },
  {
    id: "PROD-X9Y8Z7W6V5U4",
    name: "Industrial Servo Motor",
    sku: "SERVO-M200",
    category: "Electronics",
    manufacturer: "Siemens AG",
    manufacturerPublicKey: "GSIEM...RAFT",
    origin:          { lat: 48.137, lng: 11.575, city: "Munich", country: "Germany", countryCode: "DE" },
    createdAt:       1_716_000_000,
    currentStatus:   "delivered",
    currentLocation: { lat: 40.712, lng: -74.006, city: "New York", country: "United States", countryCode: "US" },
    events: [
      { id: "ev3", productId: "PROD-X9Y8Z7W6V5U4", eventType: "MANUFACTURE",   timestamp: 1_716_000_000, actor: "Siemens AG",        actorPublicKey: "GSIEM...RAFT", location: { lat: 48.137, lng: 11.575, city: "Munich", country: "Germany", countryCode: "DE" }, metadata: { serial: "SM-20240501-0044" }, txHash: "mno345pqr678mno345pqr678mno345pqr678mno345pqr678mno345pqr678mno3", ledger: 47_900_000, verified: true },
      { id: "ev4", productId: "PROD-X9Y8Z7W6V5U4", eventType: "QUALITY_CHECK", timestamp: 1_716_100_000, actor: "TÜV SÜD",          actorPublicKey: "GTUEV...CERT", location: { lat: 48.137, lng: 11.575, city: "Munich", country: "Germany", countryCode: "DE" }, metadata: { result: "pass", standard: "IEC 60034" }, txHash: "stu901vwx234stu901vwx234stu901vwx234stu901vwx234stu901vwx234stu9", ledger: 47_950_000, verified: true },
      { id: "ev5", productId: "PROD-X9Y8Z7W6V5U4", eventType: "DELIVER",       timestamp: 1_717_500_000, actor: "FedEx Freight",     actorPublicKey: "GFDEX...DLVR", location: { lat: 40.712, lng: -74.006, city: "New York", country: "United States", countryCode: "US" }, metadata: { po: "PO-2024-77821" }, txHash: "yza567bcd890yza567bcd890yza567bcd890yza567bcd890yza567bcd890yza5", ledger: 48_300_000, verified: true },
    ],
    certifications: [],
    metadata: { power_kw: "2.2", voltage: "400V" },
  },
];

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-white">Chain Overview</h1>
        <p className="text-gray-500 text-sm mt-1">Live snapshot of the Supply-Link network on Stellar Testnet</p>
      </div>

      <ChainStatsGrid stats={MOCK_STATS} />

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Products</h2>
          <a href="/track" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
            View all →
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MOCK_PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
