import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as StellarService from "../services/stellar.service";

const VerifySchema = z.object({
  productId: z.string().min(1),
});

export async function verifyProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId } = VerifySchema.parse(req.body);
    const result = await StellarService.verifyOnChain(productId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}
