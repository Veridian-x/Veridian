import type { ChainStats, Product, SupplyChainEvent } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export interface Paginated<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

interface ApiErrorBody {
  error?: string;
  details?: unknown;
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string, public readonly details?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/v1${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError(0, "Cannot reach the Veridian API. Is the backend running?");
  }

  if (!res.ok) {
    let body: ApiErrorBody = {};
    try {
      body = (await res.json()) as ApiErrorBody;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, body.error ?? `Request failed (${res.status})`, body.details);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  listProducts: (params: { limit?: number; offset?: number } = {}) => {
    const q = new URLSearchParams();
    if (params.limit) q.set("limit", String(params.limit));
    if (params.offset) q.set("offset", String(params.offset));
    const qs = q.toString();
    return request<Paginated<Product>>(`/products${qs ? `?${qs}` : ""}`);
  },
  getProduct: (id: string) => request<Product>(`/products/${encodeURIComponent(id)}`),
  createProduct: (data: Record<string, unknown>) =>
    request<Product>("/products", { method: "POST", body: JSON.stringify(data) }),
  recordEvent: (data: Record<string, unknown>) =>
    request<SupplyChainEvent>("/events", { method: "POST", body: JSON.stringify(data) }),
  verify: (productId: string) =>
    request<{ productId: string; verified: boolean; message: string; network: string }>("/verify", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
  stats: () => request<ChainStats>("/stats"),
};
