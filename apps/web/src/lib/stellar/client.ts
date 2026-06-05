import * as StellarSdk from "@stellar/stellar-sdk";

const NETWORKS = {
  mainnet: {
    horizonUrl:   "https://horizon.stellar.org",
    sorobanRpcUrl: "https://soroban.stellar.org",
    networkPassphrase: StellarSdk.Networks.PUBLIC,
  },
  testnet: {
    horizonUrl:   "https://horizon-testnet.stellar.org",
    sorobanRpcUrl: "https://soroban-testnet.stellar.org",
    networkPassphrase: StellarSdk.Networks.TESTNET,
  },
  futurenet: {
    horizonUrl:   "https://horizon-futurenet.stellar.org",
    sorobanRpcUrl: "https://rpc-futurenet.stellar.org",
    networkPassphrase: StellarSdk.Networks.FUTURENET,
  },
} as const;

type NetworkKey = keyof typeof NETWORKS;

function getNetwork(): NetworkKey {
  const n = process.env.NEXT_PUBLIC_STELLAR_NETWORK as NetworkKey;
  return NETWORKS[n] ? n : "testnet";
}

export function getHorizonServer() {
  const { horizonUrl } = NETWORKS[getNetwork()];
  return new StellarSdk.Horizon.Server(horizonUrl);
}

export function getSorobanServer() {
  const { sorobanRpcUrl } = NETWORKS[getNetwork()];
  return new StellarSdk.SorobanRpc.Server(sorobanRpcUrl, { allowHttp: false });
}

export function getNetworkPassphrase() {
  return NETWORKS[getNetwork()].networkPassphrase;
}

export function getNetworkConfig() {
  return NETWORKS[getNetwork()];
}

export async function loadAccount(publicKey: string) {
  const server = getHorizonServer();
  return server.loadAccount(publicKey);
}

export async function submitTransaction(tx: StellarSdk.Transaction) {
  const server = getHorizonServer();
  return server.submitTransaction(tx);
}

export async function getLedgerInfo() {
  const server = getHorizonServer();
  return server.ledgers().order("desc").limit(1).call();
}
