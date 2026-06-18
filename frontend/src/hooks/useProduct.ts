"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import type { Product, SupplyChainEvent } from "@/types";

export function useProduct(productId: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn: () => api.getProduct(productId),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

export function useProducts(params: { limit?: number; offset?: number } = {}) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => api.listProducts(params),
    staleTime: 60_000,
  });
}

export function useChainStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: () => api.stats(),
    staleTime: 60_000,
  });
}

export function useRegisterProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Product>) => api.createProduct(data as Record<string, unknown>),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useRecordEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, event }: { productId: string; event: Partial<SupplyChainEvent> }) =>
      api.recordEvent({ productId, ...event }),
    onSuccess: (_, { productId }) => {
      qc.invalidateQueries({ queryKey: ["product", productId] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
