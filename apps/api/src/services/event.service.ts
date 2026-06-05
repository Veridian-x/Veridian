import { v4 as uuid } from "uuid";
import type { SupplyEvent } from "../models/product.model";
import * as ProductService from "./product.service";

type EventInput = Omit<SupplyEvent, "id" | "timestamp" | "verified">;

export async function record(input: EventInput): Promise<SupplyEvent> {
  const event: SupplyEvent = {
    id:        uuid(),
    timestamp: Math.floor(Date.now() / 1000),
    verified:  false,
    ...input,
  };

  await ProductService.appendEvent(input.productId, event);
  return event;
}
