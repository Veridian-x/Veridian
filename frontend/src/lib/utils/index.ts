import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function truncateAddress(address: string, chars = 6): string {
  if (!address) return "";
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatTimestamp(ts: number): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(ts * 1000));
}

export function generateProductId(sku: string, manufacturer: string): string {
  const raw = `${sku}-${manufacturer}-${Date.now()}`;
  return btoa(raw).replace(/[+/=]/g, "").slice(0, 24).toUpperCase();
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    manufactured:     "text-blue-400 bg-blue-400/10",
    quality_checked:  "text-purple-400 bg-purple-400/10",
    packaged:         "text-yellow-400 bg-yellow-400/10",
    in_transit:       "text-indigo-400 bg-indigo-400/10",
    at_warehouse:     "text-orange-400 bg-orange-400/10",
    out_for_delivery: "text-cyan-400 bg-cyan-400/10",
    delivered:        "text-green-400 bg-green-400/10",
    recalled:         "text-red-400 bg-red-400/10",
  };
  return map[status] ?? "text-gray-400 bg-gray-400/10";
}

export function eventIcon(eventType: string): string {
  const map: Record<string, string> = {
    MANUFACTURE:    "🏭",
    QUALITY_CHECK:  "✅",
    PACKAGE:        "📦",
    SHIP:           "🚢",
    RECEIVE:        "📥",
    INSPECT:        "🔍",
    DELIVER:        "🏠",
    RECALL:         "⚠️",
    CERTIFY:        "🏅",
  };
  return map[eventType] ?? "📌";
}

function explorerBase(network: string): string {
  return network === "mainnet"
    ? "https://stellar.expert/explorer/public"
    : "https://stellar.expert/explorer/testnet";
}

export function explorerUrl(txHash: string, network: string = "testnet"): string {
  return `${explorerBase(network)}/tx/${txHash}`;
}

export function accountExplorerUrl(publicKey: string, network: string = "testnet"): string {
  return `${explorerBase(network)}/account/${publicKey}`;
}
