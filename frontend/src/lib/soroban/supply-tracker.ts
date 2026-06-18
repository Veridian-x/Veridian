import * as StellarSdk from "@stellar/stellar-sdk";
import { getSorobanServer, getNetworkPassphrase } from "../stellar/client";
import { signWithFreighter } from "../stellar/freighter";
import type { EventType, GeoLocation } from "@/types";

/**
 * Browser-side Soroban client for the Veridian supply_tracker contract.
 *
 * Writes are signed with the user's Freighter wallet — secret keys never touch
 * this code. Reads are performed via read-only simulation. Geo coordinates are
 * stored on-chain as i64 scaled by 1e6 to match the contract.
 */

const SCALE = 1_000_000;

function requireContractId(): string {
  const id = process.env.NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID;
  if (!id) throw new Error("NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID is not set.");
  return id;
}

const str = (v: string) => StellarSdk.nativeToScVal(v, { type: "string" });
const i64 = (v: number) => StellarSdk.nativeToScVal(BigInt(Math.round(v * SCALE)), { type: "i64" });
const addr = (pk: string) => new StellarSdk.Address(pk).toScVal();

// Soroban unit enum variants encode as a single-element vec holding the variant symbol.
function eventTypeScVal(eventType: EventType): StellarSdk.xdr.ScVal {
  const map: Record<EventType, string> = {
    MANUFACTURE: "Manufacture",
    QUALITY_CHECK: "QualityCheck",
    PACKAGE: "Package",
    SHIP: "Ship",
    RECEIVE: "Receive",
    INSPECT: "Inspect",
    DELIVER: "Deliver",
    RECALL: "Recall",
    CERTIFY: "Certify",
  };
  return StellarSdk.xdr.ScVal.scvVec([StellarSdk.xdr.ScVal.scvSymbol(map[eventType])]);
}

function metadataScVal(metadata: Record<string, string>): StellarSdk.xdr.ScVal {
  const entries = Object.entries(metadata)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(
      ([k, v]) =>
        new StellarSdk.xdr.ScMapEntry({ key: str(k), val: str(v) })
    );
  return StellarSdk.xdr.ScVal.scvMap(entries);
}

/** Build, simulate, sign with Freighter, submit, and await the result. */
async function invoke(
  publicKey: string,
  operation: StellarSdk.xdr.Operation
): Promise<StellarSdk.SorobanRpc.Api.GetSuccessfulTransactionResponse> {
  const server = getSorobanServer();
  const passphrase = getNetworkPassphrase();
  const account = await server.getAccount(publicKey);

  const built = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: passphrase,
  })
    .addOperation(operation)
    .setTimeout(60)
    .build();

  const prepared = await server.prepareTransaction(built);
  const signedXdr = await signWithFreighter(prepared.toXDR(), passphrase, publicKey);
  const signed = StellarSdk.TransactionBuilder.fromXDR(signedXdr, passphrase);

  const sent = await server.sendTransaction(signed as StellarSdk.Transaction);
  if (sent.status === "ERROR") {
    throw new Error(`Transaction submission failed: ${JSON.stringify(sent.errorResult)}`);
  }

  // Poll until the network reports a final status.
  let result = await server.getTransaction(sent.hash);
  const deadline = Date.now() + 30_000;
  while (result.status === StellarSdk.SorobanRpc.Api.GetTransactionStatus.NOT_FOUND && Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    result = await server.getTransaction(sent.hash);
  }

  if (result.status !== StellarSdk.SorobanRpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`Transaction did not succeed: ${result.status}`);
  }
  return result;
}

export async function registerProduct(params: {
  publicKey: string;
  productId: string;
  name: string;
  sku: string;
  category: string;
  origin: GeoLocation;
}): Promise<string> {
  const contract = new StellarSdk.Contract(requireContractId());
  const op = contract.call(
    "register_product",
    addr(params.publicKey),
    str(params.productId),
    str(params.name),
    str(params.sku),
    str(params.category),
    i64(params.origin.lat),
    i64(params.origin.lng),
    str(params.origin.city),
    str(params.origin.country)
  );
  await invoke(params.publicKey, op);
  return params.productId;
}

export async function recordEvent(params: {
  publicKey: string;
  productId: string;
  eventType: EventType;
  location: GeoLocation;
  metadata: Record<string, string>;
}): Promise<void> {
  const contract = new StellarSdk.Contract(requireContractId());
  const op = contract.call(
    "record_event",
    addr(params.publicKey),
    str(params.productId),
    eventTypeScVal(params.eventType),
    i64(params.location.lat),
    i64(params.location.lng),
    str(params.location.city),
    str(params.location.country),
    metadataScVal(params.metadata)
  );
  await invoke(params.publicKey, op);
}

/** Read-only simulation of a view function; returns the native-decoded result. */
async function simulateView(method: string, ...args: StellarSdk.xdr.ScVal[]): Promise<unknown> {
  const server = getSorobanServer();
  const contract = new StellarSdk.Contract(requireContractId());
  const account = new StellarSdk.Account(StellarSdk.Keypair.random().publicKey(), "0");

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: getNetworkPassphrase(),
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (StellarSdk.SorobanRpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error);
  }
  if (!sim.result) return null;
  return StellarSdk.scValToNative(sim.result.retval);
}

export async function getProductHistory(productId: string): Promise<unknown> {
  return simulateView("get_product", str(productId));
}

export async function verifyProduct(productId: string): Promise<boolean> {
  try {
    return (await simulateView("verify_product", str(productId))) === true;
  } catch {
    return false;
  }
}
