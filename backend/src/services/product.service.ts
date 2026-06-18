import type { Product, ProductStatus, SupplyEvent } from "../models/product.model";
import { ConflictError, NotFoundError } from "../lib/errors";

/**
 * In-memory product store.
 *
 * This is intentionally a single, swappable module: every consumer goes through
 * these functions, so migrating to PostgreSQL/Prisma or Soroban-as-source-of-truth
 * only requires reimplementing this file. The async signatures already match a
 * real datastore.
 */
const store = new Map<string, Product>();

export interface ListOptions {
  limit?: number;
  offset?: number;
}

export interface ListResult {
  items: Product[];
  total: number;
  limit: number;
  offset: number;
}

export async function findAll({ limit = 50, offset = 0 }: ListOptions = {}): Promise<ListResult> {
  const all = Array.from(store.values()).sort((a, b) => b.createdAt - a.createdAt);
  return {
    items: all.slice(offset, offset + limit),
    total: all.length,
    limit,
    offset,
  };
}

export async function findById(id: string): Promise<Product | null> {
  return store.get(id) ?? null;
}

export async function create(data: Omit<Product, "events" | "certifications">): Promise<Product> {
  if (store.has(data.id)) {
    throw new ConflictError("Product already registered");
  }

  const product: Product = { ...data, events: [], certifications: [] };
  store.set(product.id, product);
  return product;
}

export async function appendEvent(productId: string, event: SupplyEvent): Promise<Product> {
  const product = store.get(productId);
  if (!product) throw new NotFoundError("Product not found");

  product.events.push(event);
  product.currentLocation = event.location;
  product.currentStatus = deriveStatus(event.eventType);
  store.set(productId, product);
  return product;
}

/** Test-only helper to reset the store between runs. */
export function _clear(): void {
  store.clear();
}

function deriveStatus(eventType: string): ProductStatus {
  const map: Record<string, ProductStatus> = {
    MANUFACTURE: "manufactured",
    QUALITY_CHECK: "quality_checked",
    PACKAGE: "packaged",
    SHIP: "in_transit",
    RECEIVE: "at_warehouse",
    INSPECT: "at_warehouse",
    DELIVER: "delivered",
    RECALL: "recalled",
  };
  return map[eventType] ?? "in_transit";
}
