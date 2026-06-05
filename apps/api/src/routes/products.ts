import { Router } from "express";
import { listProducts, getProduct, createProduct } from "../controllers/products.controller";

export const productsRouter = Router();

productsRouter.get("/",    listProducts);
productsRouter.get("/:id", getProduct);
productsRouter.post("/",   createProduct);
