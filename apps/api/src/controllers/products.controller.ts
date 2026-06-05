import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as ProductService from "../services/product.service";

const CreateSchema = z.object({
  id:           z.string().min(8),
  name:         z.string().min(1),
  sku:          z.string().min(1),
  category:     z.string().min(1),
  manufacturer: z.string().min(1),
  manufacturerPublicKey: z.string().default(""),
  origin: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string().default(""),
  }),
  currentStatus: z.string().default("manufactured"),
  currentLocation: z.object({
    lat: z.number(), lng: z.number(),
    city: z.string(), country: z.string(), countryCode: z.string().default(""),
  }),
  metadata:  z.record(z.string()).default({}),
  createdAt: z.number(),
});

export async function listProducts(_req: Request, res: Response, next: NextFunction) {
  try {
    const products = await ProductService.findAll();
    res.json(products);
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await ProductService.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = CreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(422).json({ error: parsed.error.flatten() });

    const product = await ProductService.create(parsed.data);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}
