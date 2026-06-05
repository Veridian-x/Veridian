import { Router } from "express";
import { recordEvent } from "../controllers/events.controller";

export const eventsRouter = Router();

eventsRouter.post("/", recordEvent);
