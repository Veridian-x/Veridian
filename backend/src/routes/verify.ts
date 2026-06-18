import { Router } from "express";
import { verifyProduct } from "../controllers/verify.controller";

export const verifyRouter = Router();

verifyRouter.post("/", verifyProduct);
