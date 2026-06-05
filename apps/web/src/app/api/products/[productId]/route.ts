import { NextRequest, NextResponse } from "next/server";

// Shared store — in production this hits a real DB
const STORE: Map<string, unknown> = new Map();

export async function GET(
  _req: NextRequest,
  { params }: { params: { productId: string } }
) {
  const product = STORE.get(params.productId);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(product);
}
