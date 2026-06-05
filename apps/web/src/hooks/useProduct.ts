"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Product, SupplyChainEvent } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}/api/v1${path}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}/api/v1${path}`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export function useProduct(productId: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn:  () => get<Product>(`/products/${productId}`),
    enabled:  !!productId,
    staleTime: 30_000,
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn:  () => get<Product[]>("/products"),
    staleTime: 60_000,
  });
}

export function useRegisterProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Product>) => post<Product>("/products", data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useRecordEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, event }: { productId: string; event: Partial<SupplyChainEvent> }) =>
      post<SupplyChainEvent>("/events", { productId, ...event }),
    onSuccess: (_, { productId }) => {
      qc.invalidateQueries({ queryKey: ["product", productId] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
