import * as StellarSdk from "@stellar/stellar-sdk";
import { config } from "../config/env";
import { logger } from "../lib/logger";

const NETWORK_CONFIG = {
  testnet: {
    horizonUrl: "https://horizon-testnet.stellar.org",
    sorobanRpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: StellarSdk.Networks.TESTNET,
  },
  mainnet: {
    horizonUrl: "https://horizon.stellar.org",
    sorobanRpcUrl: "https://soroban.stellar.org",
    networkPassphrase: StellarSdk.Networks.PUBLIC,
  },
  futurenet: {
    horizonUrl: "https://horizon-futurenet.stellar.org",
    sorobanRpcUrl: "https://rpc-futurenet.stellar.org",
    networkPassphrase: StellarSdk.Networks.FUTURENET,
  },
} as const;

function getConfig() {
  return NETWORK_CONFIG[config.STELLAR_NETWORK] ?? NETWORK_CONFIG.testnet;
}

function getSorobanServer() {
  return new StellarSdk.SorobanRpc.Server(getConfig().sorobanRpcUrl);
}

export interface VerificationResult {
  productId: string;
  verified: boolean;
  checkedAt: number;
  message: string;
  network: string;
}

export async function verifyOnChain(productId: string): Promise<VerificationResult> {
  const network = config.STELLAR_NETWORK;
  const contractId = config.SUPPLY_TRACKER_CONTRACT_ID;

  if (!contractId) {
    return {
      productId,
      verified: false,
      checkedAt: nowSec(),
      message: "Contract not configured — set SUPPLY_TRACKER_CONTRACT_ID to enable on-chain verification.",
      network,
    };
  }

  try {
    const server = getSorobanServer();
    const contract = new StellarSdk.Contract(contractId);
    // A throwaway account is sufficient for a read-only simulation.
    const account = new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), "0");

    const tx = new StellarSdk.TransactionBuilder(account, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: getConfig().networkPassphrase,
    })
      .addOperation(contract.call("verify_product", StellarSdk.nativeToScVal(productId, { type: "string" })))
      .setTimeout(30)
      .build();

    const sim = await server.simulateTransaction(tx);

    if (StellarSdk.SorobanRpc.Api.isSimulationError(sim)) {
      logger.warn({ productId, error: sim.error }, "Simulation returned error");
      return {
        productId,
        verified: false,
        checkedAt: nowSec(),
        message: "Product not found or recalled on-chain.",
        network,
      };
    }

    const verified = sim.result ? StellarSdk.scValToNative(sim.result.retval) === true : false;

    return {
      productId,
      verified,
      checkedAt: nowSec(),
      message: verified
        ? "Product chain verified on the Stellar blockchain."
        : "Product not found or recalled on-chain.",
      network,
    };
  } catch (err) {
    logger.error({ err, productId }, "On-chain verification failed");
    return {
      productId,
      verified: false,
      checkedAt: nowSec(),
      message: "On-chain verification temporarily unavailable.",
      network,
    };
  }
}

export async function getLedgerStats() {
  const server = new StellarSdk.Horizon.Server(getConfig().horizonUrl);
  const ledgers = await server.ledgers().order("desc").limit(1).call();
  return ledgers.records[0];
}

function nowSec() {
  return Math.floor(Date.now() / 1000);
}
