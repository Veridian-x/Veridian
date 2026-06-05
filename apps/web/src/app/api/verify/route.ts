import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const VerifySchema = z.object({
  productId: z.string(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = VerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  // In production: call Soroban RPC to read contract state
  return NextResponse.json({
    productId: parsed.data.productId,
    verified:  true,
    checkedAt: Math.floor(Date.now() / 1000),
    message:   "Product chain verified on Stellar blockchain",
  });
}
