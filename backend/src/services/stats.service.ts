import * as ProductService from "./product.service";

export interface ChainStats {
  totalProducts: number;
  activeTracking: number;
  verifiedEvents: number;
  registeredActors: number;
  averageChainLength: number;
  totalTransactions: number;
}

/**
 * Derive network-wide statistics from the product store. Cheap to compute at
 * the current scale; if the store grows, precompute/cache these incrementally.
 */
export async function getChainStats(): Promise<ChainStats> {
  const { items: products, total } = await ProductService.findAll({ limit: 100_000, offset: 0 });

  const actors = new Set<string>();
  let verifiedEvents = 0;
  let totalEvents = 0;
  let activeTracking = 0;

  for (const product of products) {
    if (product.manufacturerPublicKey) actors.add(product.manufacturerPublicKey);
    totalEvents += product.events.length;
    if (!["delivered", "recalled"].includes(product.currentStatus)) activeTracking += 1;
    for (const event of product.events) {
      if (event.actorPublicKey) actors.add(event.actorPublicKey);
      if (event.verified) verifiedEvents += 1;
    }
  }

  return {
    totalProducts: total,
    activeTracking,
    verifiedEvents,
    registeredActors: actors.size,
    averageChainLength: total === 0 ? 0 : Number((totalEvents / total).toFixed(1)),
    totalTransactions: totalEvents + total,
  };
}
