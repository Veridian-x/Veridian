import { config as loadEnv } from "dotenv";
import { z } from "zod";

// Load .env.local first (developer overrides), then .env as a fallback.
loadEnv({ path: ".env.local" });
loadEnv();

/**
 * Centralised, validated environment configuration.
 * The process exits early with a readable message if anything is missing or
 * malformed — we never want a half-configured server accepting traffic.
 */
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default("0.0.0.0"),

  // Comma-separated list of allowed CORS origins.
  CORS_ORIGIN: z.string().default("http://localhost:3000"),

  // Stellar / Soroban
  STELLAR_NETWORK: z.enum(["testnet", "mainnet", "futurenet"]).default("testnet"),
  SUPPLY_TRACKER_CONTRACT_ID: z.string().optional().default(""),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),

  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error(
    "[veridian:api] Invalid environment configuration:\n",
    JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)
  );
  process.exit(1);
}

const env = parsed.data;

export const config = {
  ...env,
  isProduction: env.NODE_ENV === "production",
  isTest: env.NODE_ENV === "test",
  corsOrigins: env.CORS_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean),
};

export type AppConfig = typeof config;
