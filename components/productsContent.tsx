import ProductCatalog from "@/components/productCatalog";
import { getProductsServer } from "@/lib/productApi.server";
import type { Product } from "@/lib/productApi";

export default async function ProductsContent() {
  let products: Product[] = [];
  let error = "";

  try {
    products = await getProductsServer();
  } catch (err) {
    error =
      err instanceof Error
        ? err.message
        : "Failed to load products";
  }

  return (
    <ProductCatalog
      initialProducts={products}
      initialError={error}
      headingLevel="h1"
      subtitle="Browse our full collection"
    />
  );
}