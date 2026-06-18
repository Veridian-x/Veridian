import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as EventService from "../services/event.service";

const EventSchema = z.object({
  productId: z.string().min(1),
  eventType: z.enum([
    "MANUFACTURE",
    "QUALITY_CHECK",
    "PACKAGE",
    "SHIP",
    "RECEIVE",
    "INSPECT",
    "DELIVER",
    "RECALL",
    "CERTIFY",
  ]),
  actor: z.string().optional(),
  actorPublicKey: z.string().min(56).max(56),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
    city: z.string().min(1),
    country: z.string().min(1),
    countryCode: z.string().default(""),
  }),
  metadata: z.record(z.string()).default({}),
  txHash: z.string().default(""),
  ledger: z.number().int().nonnegative().default(0),
});

export async function recordEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const data = EventSchema.parse(req.body);
    const event = await EventService.record(data);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
}
