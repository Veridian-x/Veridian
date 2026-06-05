import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as EventService from "../services/event.service";

const EventSchema = z.object({
  productId: z.string().min(1),
  eventType: z.enum([
    "MANUFACTURE","QUALITY_CHECK","PACKAGE","SHIP",
    "RECEIVE","INSPECT","DELIVER","RECALL","CERTIFY",
  ]),
  actor:          z.string().optional(),
  actorPublicKey: z.string().min(56),
  location: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string().default(""),
  }),
  metadata: z.record(z.string()).default({}),
  txHash:   z.string().default(""),
  ledger:   z.number().default(0),
});

export async function recordEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = EventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(422).json({ error: parsed.error.flatten() });

    const event = await EventService.record(parsed.data);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}
