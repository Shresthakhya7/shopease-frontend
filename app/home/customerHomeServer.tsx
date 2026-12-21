import { getProductsServer } from "@/lib/productApi.server";
import type { Product } from "@/lib/productApi";
import CustomerHome from "./customerHome";

export default async function CustomerHomeServer() {
  let products: Product[] = [];
  let error = "";

  try {
    products = await getProductsServer();
  } catch (err) {
    error =
      err instanceof Error ? err.message : "Failed to load products";
  }

  return (
    <CustomerHome
      initialProducts={products}
      initialError={error}
    />
  );
}