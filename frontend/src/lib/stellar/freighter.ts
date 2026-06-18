"use client";

import {
  isConnected,
  isAllowed,
  setAllowed,
  requestAccess,
  getAddress,
  getNetwork,
  signTransaction,
} from "@stellar/freighter-api";

/**
 * Thin, defensive wrapper around the official Freighter browser API.
 * Every call normalises the `{ value, error }` shape Freighter returns and
 * throws a plain `Error` with a user-readable message on failure.
 */

export async function isFreighterInstalled(): Promise<boolean> {
  try {
    const res = await isConnected();
    return res.isConnected;
  } catch {
    return false;
  }
}

export async function connectFreighter(): Promise<string> {
  if (!(await isFreighterInstalled())) {
    throw new Error("Freighter wallet not detected. Install it from freighter.app");
  }

  const allowed = await isAllowed();
  if (!allowed.isAllowed) {
    await setAllowed();
  }

  const access = await requestAccess();
  if (access.error) throw new Error(access.error);
  if (!access.address) throw new Error("No account selected in Freighter.");
  return access.address;
}

export async function getFreighterAddress(): Promise<string | null> {
  try {
    const res = await getAddress();
    if (res.error || !res.address) return null;
    return res.address;
  } catch {
    return null;
  }
}

export async function getFreighterNetwork(): Promise<string | null> {
  try {
    const res = await getNetwork();
    return res.network ?? null;
  } catch {
    return null;
  }
}

/**
 * Sign a transaction XDR with Freighter and return the signed XDR.
 */
export async function signWithFreighter(
  xdr: string,
  networkPassphrase: string,
  address: string
): Promise<string> {
  const res = await signTransaction(xdr, { networkPassphrase, address });
  if (res.error) throw new Error(typeof res.error === "string" ? res.error : "Signing was rejected.");
  return res.signedTxXdr;
}
