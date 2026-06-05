import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const RegisterSchema = z.object({
  id:           z.string().min(8),
  name:         z.string().min(1),
  sku:          z.string().min(1),
  category:     z.string().min(1),
  manufacturer: z.string().min(1),
  origin: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string(),
  }),
  currentStatus:   z.string(),
  currentLocation: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string(),
  }),
  manufacturerPublicKey: z.string(),
  metadata:       z.record(z.string()).optional(),
  createdAt:      z.number(),
});

// In production: read from PostgreSQL / Soroban RPC
const IN_MEMORY_STORE: Map<string, unknown> = new Map();

export async function GET() {
  const products = Array.from(IN_MEMORY_STORE.values());
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const product = {
    ...parsed.data,
    events:         [],
    certifications: [],
  };

  IN_MEMORY_STORE.set(product.id, product);

  return NextResponse.json(product, { status: 201 });
}
