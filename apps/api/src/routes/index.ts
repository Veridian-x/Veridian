import { Router } from "express";
import { productsRouter } from "./products";
import { eventsRouter }   from "./events";
import { verifyRouter }   from "./verify";

export const router = Router();

router.use("/products", productsRouter);
router.use("/events",   eventsRouter);
router.use("/verify",   verifyRouter);
