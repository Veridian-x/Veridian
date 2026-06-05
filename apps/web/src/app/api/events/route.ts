import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";

const EventSchema = z.object({
  productId:      z.string(),
  eventType:      z.enum(["MANUFACTURE","QUALITY_CHECK","PACKAGE","SHIP","RECEIVE","INSPECT","DELIVER","RECALL","CERTIFY"]),
  actor:          z.string().optional(),
  actorPublicKey: z.string().min(56),
  location: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string().optional().default(""),
  }),
  metadata: z.record(z.string()).optional().default({}),
  txHash:   z.string().optional().default(""),
  ledger:   z.number().optional().default(0),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = EventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const event = {
    id:        randomUUID(),
    timestamp: Math.floor(Date.now() / 1000),
    verified:  false,
    ...parsed.data,
  };

  return NextResponse.json(event, { status: 201 });
}
