import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import { config } from "./config/env";
import { logger } from "./lib/logger";
import { router } from "./routes";
import { errorHandler } from "./middleware/error";
import { notFoundHandler } from "./middleware/notFound";

/**
 * Builds the Express application. Kept separate from the HTTP server bootstrap
 * so it can be imported directly in tests without binding a port.
 */
export function createApp(): Express {
  const app = express();

  // Behind a load balancer / reverse proxy in production.
  app.set("trust proxy", 1);
  app.disable("x-powered-by");

  app.use(helmet());
  app.use(compression());

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin / server-to-server (no Origin header) and whitelisted origins.
        if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
    })
  );

  app.use(express.json({ limit: "100kb" }));

  // Attach a request id and structured request logging.
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const existing = req.headers["x-request-id"];
        const id = (Array.isArray(existing) ? existing[0] : existing) ?? randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },
      autoLogging: { ignore: (req) => req.url === "/health" },
    })
  );

  app.use(
    rateLimit({
      windowMs: config.RATE_LIMIT_WINDOW_MS,
      max: config.RATE_LIMIT_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many requests, please try again later." },
    })
  );

  app.get("/health", (_req, res) =>
    res.json({ status: "ok", service: "veridian-api", network: config.STELLAR_NETWORK })
  );

  app.use("/api/v1", router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
