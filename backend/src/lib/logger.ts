import pino from "pino";
import { config } from "../config/env";

/**
 * Structured JSON logger. In development we pretty-print for readability;
 * in production we emit raw JSON for log aggregators (Loki, CloudWatch, …).
 */
export const logger = pino({
  level: config.LOG_LEVEL,
  transport: config.isProduction
    ? undefined
    : {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "SYS:HH:MM:ss", ignore: "pid,hostname" },
      },
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie"],
    remove: true,
  },
});
