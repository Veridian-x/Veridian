import type { Product } from "../models/product.model";

// In-memory store — swap for PostgreSQL / Prisma in production
const store = new Map<string, Product>();

export async function findAll(): Promise<Product[]> {
  return Array.from(store.values());
}

export async function findById(id: string): Promise<Product | null> {
  return store.get(id) ?? null;
}

export async function create(data: Omit<Product, "events" | "certifications">): Promise<Product> {
  if (store.has(data.id)) {
    throw Object.assign(new Error("Product already registered"), { statusCode: 409 });
  }

  const product: Product = { ...data, events: [], certifications: [] };
  store.set(product.id, product);
  return product;
}

export async function appendEvent(productId: string, event: Product["events"][number]): Promise<Product> {
  const product = store.get(productId);
  if (!product) throw Object.assign(new Error("Product not found"), { statusCode: 404 });

  product.events.push(event);
  product.currentLocation = event.location;
  product.currentStatus   = deriveStatus(event.eventType);
  store.set(productId, product);
  return product;
}

function deriveStatus(eventType: string): Product["currentStatus"] {
  const map: Record<string, Product["currentStatus"]> = {
    MANUFACTURE:   "manufactured",
    QUALITY_CHECK: "quality_checked",
    PACKAGE:       "packaged",
    SHIP:          "in_transit",
    RECEIVE:       "at_warehouse",
    DELIVER:       "delivered",
    RECALL:        "recalled",
  };
  return map[eventType] ?? "in_transit";
}
