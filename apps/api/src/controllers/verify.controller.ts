import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as StellarService from "../services/stellar.service";

const VerifySchema = z.object({
  productId: z.string().min(1),
});

export async function verifyProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = VerifySchema.safeParse(req.body);
    if (!parsed.success) return res.status(422).json({ error: parsed.error.flatten() });

    const result = await StellarService.verifyOnChain(parsed.data.productId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
