import * as StellarSdk from "@stellar/stellar-sdk";
import { getSorobanServer, getNetworkPassphrase } from "../stellar/client";
import type { EventType, GeoLocation } from "@/types";

const CONTRACT_ID = process.env.NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID ?? "";

function contractId() {
  if (!CONTRACT_ID) throw new Error("NEXT_PUBLIC_SUPPLY_TRACKER_CONTRACT_ID not set");
  return CONTRACT_ID;
}

export async function registerProduct(params: {
  sourceKeypair: StellarSdk.Keypair;
  productId: string;
  name: string;
  sku: string;
  category: string;
  origin: GeoLocation;
}) {
  const server = getSorobanServer();
  const contract = new StellarSdk.Contract(contractId());
  const account = await server.getAccount(params.sourceKeypair.publicKey());

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: getNetworkPassphrase(),
  })
    .addOperation(
      contract.call(
        "register_product",
        StellarSdk.xdr.ScVal.scvString(params.productId),
        StellarSdk.xdr.ScVal.scvString(params.name),
        StellarSdk.xdr.ScVal.scvString(params.sku),
        StellarSdk.xdr.ScVal.scvString(params.category),
        StellarSdk.xdr.ScVal.scvString(`${params.origin.lat},${params.origin.lng}`),
        StellarSdk.xdr.ScVal.scvString(params.origin.country),
      )
    )
    .setTimeout(30)
    .build();

  const prepared = await server.prepareTransaction(tx);
  prepared.sign(params.sourceKeypair);

  return server.sendTransaction(prepared);
}

export async function recordEvent(params: {
  sourceKeypair: StellarSdk.Keypair;
  productId: string;
  eventType: EventType;
  location: GeoLocation;
  metadata: Record<string, string>;
}) {
  const server = getSorobanServer();
  const contract = new StellarSdk.Contract(contractId());
  const account = await server.getAccount(params.sourceKeypair.publicKey());

  const metaVec = StellarSdk.xdr.ScVal.scvString(JSON.stringify(params.metadata));

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: getNetworkPassphrase(),
  })
    .addOperation(
      contract.call(
        "record_event",
        StellarSdk.xdr.ScVal.scvString(params.productId),
        StellarSdk.xdr.ScVal.scvString(params.eventType),
        StellarSdk.xdr.ScVal.scvString(`${params.location.lat},${params.location.lng}`),
        StellarSdk.xdr.ScVal.scvString(params.location.city),
        StellarSdk.xdr.ScVal.scvString(params.location.country),
        metaVec,
      )
    )
    .setTimeout(30)
    .build();

  const prepared = await server.prepareTransaction(tx);
  prepared.sign(params.sourceKeypair);

  return server.sendTransaction(prepared);
}

export async function getProductHistory(productId: string) {
  const server = getSorobanServer();
  const contract = new StellarSdk.Contract(contractId());

  const result = await server.simulateTransaction(
    new StellarSdk.TransactionBuilder(
      { accountId: () => StellarSdk.Keypair.random().publicKey(), sequenceNumber: () => "0", incrementSequenceNumber: () => {} } as unknown as StellarSdk.Account,
      { fee: StellarSdk.BASE_FEE, networkPassphrase: getNetworkPassphrase() }
    )
      .addOperation(contract.call("get_product", StellarSdk.xdr.ScVal.scvString(productId)))
      .setTimeout(30)
      .build()
  );

  return result;
}

export async function verifyProduct(productId: string): Promise<boolean> {
  const server = getSorobanServer();
  const contract = new StellarSdk.Contract(contractId());

  const result = await server.simulateTransaction(
    new StellarSdk.TransactionBuilder(
      { accountId: () => StellarSdk.Keypair.random().publicKey(), sequenceNumber: () => "0", incrementSequenceNumber: () => {} } as unknown as StellarSdk.Account,
      { fee: StellarSdk.BASE_FEE, networkPassphrase: getNetworkPassphrase() }
    )
      .addOperation(contract.call("verify_product", StellarSdk.xdr.ScVal.scvString(productId)))
      .setTimeout(30)
      .build()
  );

  if ("error" in result) return false;
  return true;
}
