import * as StellarSdk from "@stellar/stellar-sdk";

const NETWORK_CONFIG = {
  testnet: {
    horizonUrl:        "https://horizon-testnet.stellar.org",
    sorobanRpcUrl:     "https://soroban-testnet.stellar.org",
    networkPassphrase: StellarSdk.Networks.TESTNET,
  },
  mainnet: {
    horizonUrl:        "https://horizon.stellar.org",
    sorobanRpcUrl:     "https://soroban.stellar.org",
    networkPassphrase: StellarSdk.Networks.PUBLIC,
  },
} as const;

function getConfig() {
  const n = (process.env.STELLAR_NETWORK ?? "testnet") as keyof typeof NETWORK_CONFIG;
  return NETWORK_CONFIG[n] ?? NETWORK_CONFIG.testnet;
}

function getSorobanServer() {
  return new StellarSdk.SorobanRpc.Server(getConfig().sorobanRpcUrl, { allowHttp: false });
}

export async function verifyOnChain(productId: string): Promise<{
  productId: string;
  verified:  boolean;
  checkedAt: number;
  message:   string;
}> {
  const contractId = process.env.SUPPLY_TRACKER_CONTRACT_ID;
  if (!contractId) {
    // Contract not yet deployed — return optimistic response in dev
    return {
      productId,
      verified:  true,
      checkedAt: Math.floor(Date.now() / 1000),
      message:   "Contract not configured — dev mode",
    };
  }

  try {
    const server   = getSorobanServer();
    const contract = new StellarSdk.Contract(contractId);
    const account  = new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), "0");

    const tx = new StellarSdk.TransactionBuilder(account, {
      fee:               StellarSdk.BASE_FEE,
      networkPassphrase: getConfig().networkPassphrase,
    })
      .addOperation(contract.call("verify_product", StellarSdk.xdr.ScVal.scvString(productId)))
      .setTimeout(30)
      .build();

    const sim = await server.simulateTransaction(tx);
    const verified = !("error" in sim);

    return {
      productId,
      verified,
      checkedAt: Math.floor(Date.now() / 1000),
      message:   verified
        ? "Product chain verified on Stellar blockchain"
        : "Product not found or recalled on-chain",
    };
  } catch {
    return {
      productId,
      verified:  false,
      checkedAt: Math.floor(Date.now() / 1000),
      message:   "On-chain verification failed",
    };
  }
}

export async function getLedgerStats() {
  const server = new StellarSdk.Horizon.Server(getConfig().horizonUrl);
  const ledgers = await server.ledgers().order("desc").limit(1).call();
  return ledgers.records[0];
}
