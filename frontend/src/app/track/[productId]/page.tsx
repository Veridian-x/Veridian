import type { Metadata } from "next";
import { ProductChainClient } from "./ProductChainClient";

export const metadata: Metadata = { title: "Product Chain" };

export default function ProductChainPage({ params }: { params: { productId: string } }) {
  return <ProductChainClient productId={params.productId} />;
}
