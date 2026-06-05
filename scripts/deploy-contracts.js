#!/usr/bin/env node
/**
 * Veridian — deploy the supply_tracker Soroban contract to Stellar.
 *
 * Prerequisites:
 *   - stellar-cli installed and in PATH
 *   - DEPLOYER_SECRET set in environment (or .env)
 *   - Contract built: npm run contracts:build
 *
 * Usage:
 *   DEPLOYER_SECRET=S... node scripts/deploy-contracts.js [--network testnet|mainnet|futurenet]
 */

const { execSync } = require("child_process");
const path         = require("path");
const fs           = require("fs");

const WASM_PATH = path.join(
  __dirname,
  "../contracts/supply_tracker/target/wasm32-unknown-unknown/release/supply_tracker.wasm"
);

const network  = process.argv.includes("--network")
  ? process.argv[process.argv.indexOf("--network") + 1]
  : process.env.STELLAR_NETWORK || "testnet";

const secret = process.env.DEPLOYER_SECRET;
if (!secret) {
  console.error("Error: DEPLOYER_SECRET environment variable is required.");
  process.exit(1);
}

if (!fs.existsSync(WASM_PATH)) {
  console.error(`WASM not found at ${WASM_PATH}. Run: npm run contracts:build`);
  process.exit(1);
}

console.log(`Deploying supply_tracker to ${network}...`);

try {
  const uploadOut = execSync(
    `stellar contract deploy --wasm ${WASM_PATH} --source ${secret} --network ${network}`,
    { encoding: "utf8" }
  );
  const contractId = uploadOut.trim();
  console.log(`Contract deployed: ${contractId}`);

  // Write contract ID to both env files
  const targets = [
    path.join(__dirname, "../apps/web/.env.local"),
    path.join(__dirname, "../apps/api/.env.local"),
  ];
  for (const envPath of targets) {
    let content = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
    const key = envPath.includes("apps/web") ? "NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID" : "SUPPLY_TRACKER_CONTRACT_ID";
    content = content.replace(new RegExp(`^${key}=.*`, "m"), "");
    content += `\n${key}=${contractId}\n`;
    fs.writeFileSync(envPath, content.trim() + "\n");
    console.log(`  → ${key} written to ${path.relative(process.cwd(), envPath)}`);
  }
} catch (err) {
  console.error("Deployment failed:", err.message);
  process.exit(1);
}
