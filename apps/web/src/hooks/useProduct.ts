"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Product, SupplyChainEvent } from "@/types";

async function fetchProduct(productId: string): Promise<Product> {
  const res = await fetch(`/api/products/${productId}`);
  if (!res.ok) throw new Error("Product not found");
  return res.json();
}

async function fetchAllProducts(): Promise<Product[]> {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
}

async function createProduct(data: Partial<Product>): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to register product");
  return res.json();
}

async function addEvent(productId: string, event: Partial<SupplyChainEvent>): Promise<SupplyChainEvent> {
  const res = await fetch(`/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, ...event }),
  });
  if (!res.ok) throw new Error("Failed to record event");
  return res.json();
}

export function useProduct(productId: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProduct(productId),
    enabled: !!productId,
    staleTime: 30_000,
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: fetchAllProducts,
    staleTime: 60_000,
  });
}

export function useRegisterProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useRecordEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, event }: { productId: string; event: Partial<SupplyChainEvent> }) =>
      addEvent(productId, event),
    onSuccess: (_, { productId }) => {
      qc.invalidateQueries({ queryKey: ["product", productId] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
