import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import * as ProductService from "../services/product.service";
import { NotFoundError } from "../lib/errors";

const GeoSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  city: z.string().min(1),
  country: z.string().min(1),
  countryCode: z.string().default(""),
});

const CreateSchema = z.object({
  id: z.string().min(8),
  name: z.string().min(1),
  sku: z.string().min(1),
  category: z.string().min(1),
  manufacturer: z.string().min(1),
  manufacturerPublicKey: z.string().default(""),
  origin: GeoSchema,
  currentStatus: z
    .enum([
      "manufactured",
      "quality_checked",
      "packaged",
      "in_transit",
      "at_warehouse",
      "out_for_delivery",
      "delivered",
      "recalled",
    ])
    .default("manufactured"),
  currentLocation: GeoSchema,
  metadata: z.record(z.string()).default({}),
  createdAt: z.number().int().positive(),
});

const ListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export async function listProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const { limit, offset } = ListQuerySchema.parse(req.query);
    const result = await ProductService.findAll({ limit, offset });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await ProductService.findById(req.params.id);
    if (!product) throw new NotFoundError("Product not found");
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const data = CreateSchema.parse(req.body);
    const product = await ProductService.create(data);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}
